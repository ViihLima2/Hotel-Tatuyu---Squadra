-- =====================================================================
-- HOTEL TATUYU · Manaus  |  Banco central em tempo real (Supabase / PostgreSQL)
-- Arquivo 4: rode UMA vez no Supabase > SQL Editor > New query > cole tudo > Run.
--
-- O que este arquivo cria:
--   app_docs .......... banco central do app: todos os dados (reservas, hóspedes, quartos,
--                       pedidos...) compartilhados entre todas as contas, em qualquer aparelho.
--   reservar_quarto() . TRANSAÇÃO ATÔMICA: trava o quarto escolhido (ex.: 404), confere se
--                       ninguém já reservou alguma noite das mesmas datas e só então grava.
--   Realtime .......... cada mudança é enviada na hora para todas as telas abertas.
--
-- Regra dos quartos: cada estilo tem 4 quartos iguais (ex.: 401, 402, 403, 404).
-- Um quarto está tomado nas datas pedidas quando existe reserva "confirmada" ou "hospedado"
-- que pega pelo menos uma noite em comum (quem chega no mesmo dia ou quem já está lá há dias).
-- Pode rodar de novo sem problema (não apaga dados).
-- =====================================================================

-- ---------- 1. Banco central do app ----------
create table if not exists public.app_docs (
  colecao       text        not null,          -- ex.: 'reservations', 'users', 'rooms'
  id            text        not null,
  dados         jsonb       not null,
  atualizado_em timestamptz not null default now(),
  primary key (colecao, id)
);

-- índice para achar rápido as reservas de um quarto
create index if not exists ix_app_docs_reserva_quarto
  on public.app_docs ((dados->>'roomId'))
  where colecao = 'reservations';

-- ---------- 2. Reserva com TRANSAÇÃO ATÔMICA ----------
-- Tudo dentro da função acontece numa transação só: ou tudo dá certo, ou nada é gravado.
-- pg_advisory_xact_lock trava AQUELE quarto até o fim da transação. Se duas pessoas pedirem
-- o quarto 404 no mesmo segundo, a segunda espera a primeira terminar; aí a conferência de
-- datas já enxerga a reserva da primeira e a segunda recebe o erro OCUPADO (e escolhe 401, 402...).
create or replace function public.reservar_quarto(p_quarto text, p_entrada text, p_saida text, p_id text, p_dados jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conflito text;
begin
  if p_quarto is null or p_entrada is null or p_saida is null or p_saida <= p_entrada then
    raise exception 'DADOS_INVALIDOS' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('quarto:' || p_quarto));

  select r.id into v_conflito
    from app_docs r
   where r.colecao = 'reservations'
     and r.dados->>'roomId' = p_quarto
     and r.dados->>'status' in ('confirmada', 'hospedado')
     and r.dados->>'checkin'  < p_saida      -- datas no formato AAAA-MM-DD
     and r.dados->>'checkout' > p_entrada    -- (a saída de um é livre para a entrada de outro)
     and r.id <> p_id
   limit 1;

  if v_conflito is not null then
    raise exception 'OCUPADO: o quarto % já está reservado nessas datas', p_quarto using errcode = 'P0001';
  end if;

  insert into app_docs (colecao, id, dados) values ('reservations', p_id, p_dados);
  return jsonb_build_object('ok', true, 'quarto', p_quarto);
end;
$$;

-- ---------- 3. Permissões (Row Level Security) ----------
alter table public.app_docs enable row level security;

-- o app tem login próprio, então o site (chave anon) lê e grava os dados do app
drop policy if exists app_docs_site on public.app_docs;
create policy app_docs_site on public.app_docs for all to anon, authenticated using (true) with check (true);

revoke execute on function public.reservar_quarto(text, text, text, text, jsonb) from public;
grant  execute on function public.reservar_quarto(text, text, text, text, jsonb) to anon, authenticated;

-- ---------- 4. Tempo real ----------
alter table public.app_docs replica identity full;   -- avisa também o que foi apagado
do $$
begin
  alter publication supabase_realtime add table public.app_docs;
exception when duplicate_object then null;
end $$;

-- ---------- Consultas úteis ----------
-- Quartos e quem está em cada um:
--   select q.dados->>'number' quarto, q.dados->>'typeName' estilo,
--          r.dados->>'guestName' hospede, r.dados->>'checkin' entrada, r.dados->>'checkout' saida, r.dados->>'status' status
--     from app_docs q
--     left join app_docs r on r.colecao = 'reservations' and r.dados->>'roomId' = q.id and r.dados->>'status' in ('confirmada','hospedado')
--    where q.colecao = 'rooms' order by (q.dados->>'number')::int;
