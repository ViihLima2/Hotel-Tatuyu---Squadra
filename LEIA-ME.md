# Hotel Tatuyu · Manaus

## Como abrir
- Dê dois cliques em `index.html`, ou no VS Code use a extensão **Live Server** ("Open with Live Server").
  O que você faz fica salvo só no seu navegador (modo demonstração).
- Link publicado: https://hotel-tatuyu-chi.vercel.app

## Banco central e estoque em tempo real (Supabase)
- Cada estilo de quarto tem **5 quartos iguais e numerados** (ex.: Quarto Solteiro = 401, 402, 403, 404, 405).
- O app começou do zero: as reservas de exemplo foram apagadas e todos os quartos estão livres.
- Ao reservar, a pessoa escolhe o número entre os que estão livres **nas datas dela**. Quem já reservou
  ou já está hospedado em alguma noite dessas datas aparece como "Reservado"/"Ocupado" para todos.
- Com os 5 tomados nessas datas, aparece **Esgotado** e o botão fica bloqueado. Cancelar ou fazer check-out libera o quarto.
- Com o Supabase ligado, todas as contas usam o mesmo banco e as telas mudam na hora, sem recarregar.
- A reserva passa pela função `reservar_quarto()` dentro do banco (transação atômica, com trava por quarto):
  se duas pessoas pedirem o mesmo quarto no mesmo segundo, só uma consegue; a outra escolhe outro número.

**Para ligar** (feito por você):
1. Crie um projeto grátis em https://supabase.com (New project).
2. No projeto, abra **SQL Editor**, cole todo o arquivo `banco-de-dados/04_supabase_tempo_real.sql` e clique **Run**.
3. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public** para
   `js/supabase-config.js` (e para a mesma pasta em `htatuyu-publicar-atualizado`). Nunca use a chave `service_role`.
4. Publique de novo. Sem isso, o app fica no modo demonstração (mesmas regras, dados só no navegador).

Limite atual: o app tem login próprio, então a chave pública do site consegue ler e gravar os dados do app
(menos o estoque, que só muda pelas funções do banco). Para produção, o próximo passo é usar o login do Supabase.

## Pagamento com cartão (Asaas)
O cartão é pago **na página segura do Asaas**. O app nunca vê nem guarda o número do cartão nem o CVV.
1. O hóspede escolhe crédito (até 6× sem juros) ou débito e toca em "Pagar com segurança pelo Asaas".
2. O app pede ao servidor (`api/asaas.js`, que roda no Vercel) para criar a cobrança no Asaas.
3. Abre a página do Asaas; o hóspede paga lá.
4. O app pergunta ao Asaas a cada 4 segundos se já foi pago. Quando foi, a reserva pode ser confirmada.

**Para ligar** (feito por você, a dona da conta):
1. Crie uma conta de testes em https://sandbox.asaas.com e gere a chave em Integrações > Chave de API.
2. No Vercel, projeto **hotel-tatuyu-v17** > Settings > Environment Variables:
   nome `ASAAS_API_KEY`, valor = a chave. Depois publique de novo (Redeploy) para valer.
3. Chave que começa com `$aact_prod_` usa o Asaas de verdade; qualquer outra usa o ambiente de testes.

Sem a chave, o app continua no modo demonstração (formulário de cartão de teste, nada é cobrado).
Nunca coloque a chave dentro dos arquivos do site nem mande por chat ou e-mail.

## Bater ponto (equipe)
- Aparece no topo de **todas as telas da Área da equipe**, em todos os setores (e no celular da equipe operacional).
- Cada pessoa bate o **próprio** ponto: "Bater entrada" e depois "Bater saída" (pede confirmação). Turno da noite
  que passa da meia-noite fecha o registro do dia anterior.
- Quem não tem ficha no RH ganha uma ficha automática no primeiro ponto (ligação pelo e-mail).
- **Onde ver quem bateu:** área do **RH** > **Ponto e frequência** (horário de hoje, dias no mês, faltas,
  atrasos de mais de 10 min, horas extras e banco de horas).

## Entrar
- **Equipe:** usuário `nome.sobrenome@tatuyu.com.br` (tudo minúsculo) e senha da equipe `HMtatuyu@`.
  No primeiro acesso a pessoa cria a senha pessoal.
- **Hóspede:** "Minha reserva" > entrar ou "Criar conta de hóspede".

## Arquivos
- `index.html`: a página. Carrega os estilos, os dados e o app.
- `css/estilos.css`: cores, tema claro/escuro e o visual de todas as telas.
- `js/dados.js`: dados iniciais (quartos, preços, contas, reservas, cardápio, configurações).
- `js/equipe.js`: Área da equipe por setor (recepção, governança, manutenção, RH, financeiro, gerente, administração).
- `js/hospede.js`: extras do hóspede (avaliações, voo, pontos, passeios, idiomas).
- `js/ofertas.js`: pacotes, promoções e área de lazer.
- `js/curriculos.js`: "Trabalhe conosco" e agenda de entrevistas do RH.
- `js/pedidos.js`: pedidos para o quarto (room service, limpeza, manutenção, troca de quarto) e regras do hotel.
- `js/assistente.js`: assistente virtual, opções de cartão, pagamento pelo Asaas e o vídeo "Como funciona".
- `js/achados.js`: achados e perdidos (hóspede avisa, equipe responde), "pessoas vendo o app" e arquivos de teste do check-in.
- `js/estoque.js`: 5 quartos numerados por estilo, escolha do número, banco central (Supabase) e tempo real.
- `js/supabase-config.js`: endereço e chave pública do Supabase.
- `js/app.js`: o app principal (React + htm).
- `api/asaas.js`: servidor do pagamento (roda no Vercel; guarda a chave do Asaas escondida).
- `img/`: fotos (créditos em `img/CREDITOS-FOTOS.md`).
- `banco-de-dados/`: o banco Oracle em 3 scripts, rodados nesta ordem: `01_tabelas.sql` (67 tabelas),
  `02_dados_iniciais.sql` (dados de exemplo) e `03_regras_e_seguranca.sql` (regras, views e permissões).
  `04_supabase_tempo_real.sql` é o banco central do site no Supabase (PostgreSQL), com o estoque em tempo real.
  Esta pasta fica fora do `htatuyu-publicar-atualizado`, para não ir para o site publicado.

## Bom saber
- **Para publicar**, use a pasta `htatuyu-publicar-atualizado`: é a cópia limpa do site (sem contas de teste nem e-mails).
- A versão com Docker e banco PostgreSQL foi tirada do projeto e guardada em
  `Squadra-digital/backup-docker-hotel-tatuyu`, caso queira voltar com ela um dia.
