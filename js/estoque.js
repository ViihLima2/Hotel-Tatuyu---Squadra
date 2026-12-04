/* Hotel Tatuyu: quartos numerados em tempo real + banco de dados central (Supabase).

   REGRAS
   - Cada estilo (categoria) de quarto tem 5 quartos iguais, com número: ex. Suíte = 401, 402, 403, 404, 405.
   - Ao reservar, a pessoa escolhe o número do quarto entre os que estão livres NAS DATAS dela.
   - Um quarto aparece como "Reservado" quando outra reserva pega alguma noite das mesmas datas
     (quem chega no mesmo dia ou quem já está hospedado há vários dias).
   - Quando os 5 quartos do estilo estão tomados nessas datas, aparece "Esgotado" e o botão bloqueia.
   - Cancelamento ou check-out liberam o quarto de novo, na hora.

   COMO FUNCIONA
   - Com o Supabase configurado (js/supabase-config.js), todas as contas, em qualquer aparelho,
     usam o MESMO banco (tabela app_docs) e o Supabase Realtime avisa todas as telas na hora.
   - A reserva é gravada pela função reservar_quarto() DENTRO do banco, numa transação única:
     ela trava aquele quarto, confere se ninguém reservou as mesmas datas e só então grava.
     Se duas pessoas clicarem no mesmo quarto no mesmo segundo, só a primeira consegue;
     a segunda recebe o aviso e escolhe outro número.
   - Sem o Supabase, o app segue no modo demonstração (dados só neste navegador), com as mesmas regras.
   Carregado depois do assistente.js e antes do app.js. */

const QUARTOS_POR_ESTILO=5;
const ATIVA=r=>r&&(r.status==='confirmada'||r.status==='hospedado');
const sobrepoe=(a1,a2,b1,b2)=>a1<b2&&b1<a2;   // datas ISO (AAAA-MM-DD): saída é exclusiva

/* deixa cada estilo com exatamente 5 quartos numerados (andar = posição do estilo: 101-105, 201-205...)
   e passa as reservas antigas para os números novos. Roda uma vez. */
/* recomeço: apaga todas as reservas (e o que era ligado a elas) e deixa todos os quartos livres e limpos.
   Roda uma única vez em cada navegador; depois disso as reservas novas ficam normalmente. */
const QUARTOS_ZERAR='tatuyu_quartos_zerados_v5';
function quartosZerar(base){try{if(localStorage.getItem(QUARTOS_ZERAR))return false}catch(e){return false}
  base.reservations={};
  for(const c of ['orders','requests','charges']){const o=base[c]||{};for(const k of Object.keys(o))if(o[k]&&o[k].reservationId)delete o[k]}
  for(const q of Object.values(base.rooms||{}))if(q){q.status='limpo';q.statusAt=null}
  return true}
function quartosMigrar(base){const zerou=quartosZerar(base);quartosMigrar0(base);
  if(zerou)try{localStorage.setItem('h4e_app_v1',JSON.stringify(base));localStorage.setItem(QUARTOS_ZERAR,'1')}catch(e){}}
function quartosMigrar0(base){
  const tipos=Object.values(base.roomTypes||{}).sort((a,b)=>(a.order||0)-(b.order||0)||String(a.id).localeCompare(b.id));
  const atuais=Object.values(base.rooms||{});
  if(tipos.length&&atuais.every(r=>/^q\d+$/.test(r.id))&&tipos.every(t=>atuais.filter(r=>r.typeId===t.id).length===QUARTOS_POR_ESTILO))return;   // já migrado
  const antigos=Object.values(base.rooms||{}).filter(r=>r&&r.id).sort((a,b)=>a.number-b.number);
  const novos={},mapa={},usados=new Set();
  tipos.forEach((t,i)=>{const andar=i+1;
    for(let k=1;k<=QUARTOS_POR_ESTILO;k++){const num=andar*100+k,id='q'+num;
      const old=antigos.find(r=>r.typeId===t.id&&!usados.has(r.id));if(old){usados.add(old.id);mapa[old.id]=id}
      novos[id]={id,number:num,floor:andar,typeId:t.id,typeName:t.name,status:old?old.status:'limpo',statusAt:old?old.statusAt||null:null,checklist:old?(old.checklist||[]):[]}}});
  const reservas=Object.values(base.reservations||{});
  for(const r of reservas){
    if(r.roomId&&mapa[r.roomId]){r.roomId=mapa[r.roomId];r.roomNumber=novos[r.roomId].number;continue}
    if(!r.typeId)continue;
    const livre=Object.values(novos).find(q=>q.typeId===r.typeId&&!reservas.some(x=>x!==r&&ATIVA(x)&&x.roomId===q.id&&sobrepoe(r.checkin,r.checkout,x.checkin,x.checkout)));
    if(livre){r.roomId=livre.id;r.roomNumber=livre.number}}
  base.rooms=novos}
/* compatibilidade com o nome antigo chamado pelo app.js */
const estoqueMigrar=quartosMigrar;

/* os 5 quartos de um estilo, com a situação de cada um nas datas pedidas */
function quartosDoEstilo(d,tipo,from,to){
  const rs=(d.reservations||[]).filter(ATIVA);
  return (d.rooms||[]).filter(r=>r.typeId===tipo).sort((a,b)=>a.number-b.number).map(q=>{
    const x=from&&to?rs.find(r=>r.roomId===q.id&&sobrepoe(from,to,r.checkin,r.checkout)):null;
    const sit=q.status==='bloqueado'?'bloqueado':x?(x.status==='hospedado'?'ocupado':'reservado'):'livre';
    return Object.assign({},q,{sit,reserva:x||null})})}
function estoqueLivre(d,tipo,from,to){if(!from||!to){const t=todayISO();from=t;to=addDays(t,1)}return quartosDoEstilo(d,tipo,from,to).filter(q=>q.sit==='livre').length}

/* selo "4 de 5 livres" / "Esgotado" */
function EstoqueSelo({d,id,from,to}){const qs=quartosDoEstilo(d,id,from||todayISO(),to||addDays(todayISO(),1));const l=qs.filter(q=>q.sit==='livre').length;const tot=qs.length||QUARTOS_POR_ESTILO;
  return l?html`<span className=${'estoque-selo'+(l===1?' ultimo':'')} aria-live="polite">${l===1?'Último quarto livre':l+' de '+tot+' livres'}${from?'':' hoje'}</span>`
    :html`<span className="estoque-selo esgotado" aria-live="polite">Esgotado${from?' nessas datas':' hoje'}</span>`}

/* escolha do número do quarto (ex.: 401, 402, 403, 404) */
function EscolherQuarto({d,ty,from,to,value,onChange}){
  const qs=quartosDoEstilo(d,ty.id,from,to);const livres=qs.filter(q=>q.sit==='livre');
  // se o quarto escolhido acabou de ser reservado por outra pessoa, passa para o próximo livre
  useEffect(()=>{if(!livres.find(q=>q.id===value))onChange(livres[0]?livres[0].id:null)},[livres.map(q=>q.id).join(','),value]);
  const ROT={livre:'Livre',reservado:'Reservado',ocupado:'Ocupado',bloqueado:'Indisponível'};
  return html`<div className="stack tight escolher-quarto"><div className="row between nowrap"><h3>Escolha o seu quarto</h3><${EstoqueSelo} d=${d} id=${ty.id} from=${from} to=${to}/></div>
    ${livres.length?html`<span className="tiny muted">Os ${qs.length} quartos são iguais. Os marcados como reservados já foram escolhidos por outra pessoa nessas datas.</span>`
      :html`<span className="small" style=${{color:'var(--s-sujo)'}}>Os ${qs.length} quartos deste estilo já estão reservados de ${fdate(from)} a ${fdate(to)}. Tente outras datas ou outro estilo.</span>`}
    <div className="quartos-grid" role="radiogroup" aria-label="Número do quarto">${qs.map(q=>html`<button type="button" key=${q.id} role="radio" aria-checked=${value===q.id} disabled=${q.sit!=='livre'}
        className=${'quarto-n '+q.sit+(value===q.id?' on':'')} onClick=${()=>onChange(q.id)}><b>${q.number}</b><span>${value===q.id?'Seu quarto':ROT[q.sit]}</span></button>`)}</div></div>`}

const QUARTO_TOMADO=n=>'O quarto '+n+' acabou de ser reservado por outra pessoa para essas datas. Escolha outro número.';

/* grava a reserva conferindo, no último instante, se o quarto ainda está livre. Devolve true se já gravou. */
async function estoqueReservar(d,tipo,id,res){
  if(BANCO.on){
    const {error}=await BANCO.sb.rpc('reservar_quarto',{p_quarto:res.roomId,p_entrada:res.checkin,p_saida:res.checkout,p_id:id,p_dados:Object.assign({id},res)});
    if(error){if(/OCUPADO/i.test(error.message||''))throw new Error(QUARTO_TOMADO(res.roomNumber));throw new Error('Não foi possível confirmar a reserva agora. Confira a internet e tente de novo.')}
    Store.aplicar('reservations',id,Object.assign({id},res));
    return true}
  const conflito=(d.reservations||[]).some(x=>x.id!==id&&ATIVA(x)&&x.roomId===res.roomId&&sobrepoe(res.checkin,res.checkout,x.checkin,x.checkout));
  if(conflito)throw new Error(QUARTO_TOMADO(res.roomNumber));
  return false}
/* com quartos por data, cancelar ou fazer check-out já libera o quarto sozinho */
async function estoqueDevolver(){}

/* ---------- banco central: Supabase (dados compartilhados + tempo real) ---------- */
const BANCO={on:false,sb:null,local:null,emitir:null,fila:Promise.resolve(),erros:0};

function bancoConfig(){const c=window.TATUYU_SUPABASE;if(!c||!c.url||!c.anonKey||/COLE|SEU-PROJETO/i.test(c.url+c.anonKey))return null;return c}

async function bancoIniciar(local,emitir){
  const cfg=bancoConfig();if(!cfg||!window.supabase||!window.supabase.createClient)return false;
  try{
    const sb=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:false}});
    let linhas=[];for(let de=0;;de+=1000){const {data,error}=await sb.from('app_docs').select('colecao,id,dados').range(de,de+999);if(error)throw error;linhas=linhas.concat(data||[]);if(!data||data.length<1000)break}
    const doBanco={};for(const r of linhas)(doBanco[r.colecao]=doBanco[r.colecao]||{})[r.id]=r.dados;
    /* primeira vez (ou coleção nova do app): o banco recebe os dados iniciais do hotel */
    const enviar=[];for(const c of Object.keys(local)){if(doBanco[c]||!local[c]||typeof local[c]!=='object')continue;for(const id of Object.keys(local[c]))enviar.push({colecao:c,id,dados:local[c][id]})}
    for(let i=0;i<enviar.length;i+=400){const {error}=await sb.from('app_docs').upsert(enviar.slice(i,i+400));if(error)throw error}
    for(const c of Object.keys(doBanco))local[c]=doBanco[c];
    BANCO.sb=sb;BANCO.on=true;BANCO.local=local;BANCO.emitir=emitir;
    /* tempo real: qualquer reserva, cancelamento ou mudança feita em outro aparelho chega aqui na hora */
    sb.channel('tatuyu-tempo-real')
      .on('postgres_changes',{event:'*',schema:'public',table:'app_docs'},p=>{const r=(p.new&&p.new.colecao)?p.new:p.old;if(!r||!r.colecao)return;const L=local[r.colecao]=local[r.colecao]||{};if(p.eventType==='DELETE')delete L[r.id];else L[r.id]=p.new.dados;emitir([r.colecao])})
      .subscribe();
    emitir();return true
  }catch(e){console.warn('Banco central indisponível, usando o modo demonstração.',e);BANCO.on=false;return false}}

/* grava no banco central, em fila (na ordem em que acontece) */
function bancoEnviar(op,c,id,doc){if(!BANCO.on)return;
  BANCO.fila=BANCO.fila.then(async()=>{const q=op==='del'?BANCO.sb.from('app_docs').delete().eq('colecao',c).eq('id',id):BANCO.sb.from('app_docs').upsert({colecao:c,id,dados:doc,atualizado_em:new Date().toISOString()});const {error}=await q;if(error)throw error;BANCO.erros=0})
    .catch(e=>{BANCO.erros++;console.warn('Não salvou no banco:',c,id,e);if(BANCO.erros===1&&typeof toast==='function')toast('Sem conexão com o banco de dados. Tente de novo em instantes.','err')})}
