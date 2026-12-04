/* Hotel Tatuyu: recursos do hóspede (portal B2C do documento Hermes Hospitum).
   Cupom e calendário de preços na reserva, "pessoas vendo este quarto", avaliações,
   voo e transfer, passeios com reais ou pontos, extrato de pontos, auxílio recreativo
   e seletor de idioma (PT, EN, ES). Carregado depois do equipe.js e antes do app.js. */

/* ---------- cupom de desconto ---------- */
function cupomValidar(d,code,noites,bruto){const c=String(code||'').trim().toUpperCase();if(!c)return {erro:'Digite o código do cupom.'};const cp=(d.coupons||[]).find(x=>x.code===c);const t=todayISO();
  if(!cp)return {erro:'Cupom não encontrado.'};if(!cp.active)return {erro:'Esse cupom está pausado.'};if(cp.until<t)return {erro:'Esse cupom expirou em '+fdate(cp.until)+'.'};if((cp.uses||0)>=cp.limit)return {erro:'Esse cupom já atingiu o limite de usos.'};
  if(noites<(cp.minNights||1))return {erro:'Esse cupom vale a partir de '+cp.minNights+' noites.'};const off=r2(Math.min(bruto,cp.kind==='pct'?bruto*cp.value/100:cp.value));return {ok:true,id:cp.id,code:cp.code,off,label:cp.kind==='pct'?cp.value+'%':money(cp.value)}}
function CupomCampo({d,noites,bruto,cupom,setCupom}){const [txt,setTxt]=useState(cupom?cupom.code:'');const [err,setErr]=useState('');
  function aplicar(){const r=cupomValidar(d,txt,noites,bruto);if(r.erro){setErr(r.erro);setCupom(null)}else{setErr('');setCupom(r);toast('Cupom '+r.code+' aplicado: − '+money(r.off)+'.')}}
  return html`<div className="stack tight"><label className="small b" htmlFor="cp-in">Cupom de desconto</label><div className="row nowrap"><input id="cp-in" value=${txt} placeholder="Ex.: VERAO10" style=${{textTransform:'uppercase'}} onChange=${e=>{setTxt(e.target.value);if(cupom)setCupom(null)}}/><button type="button" className="btn" onClick=${aplicar}>Aplicar</button></div>${err?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>${err}</span>`:cupom?html`<span className="tiny" style=${{color:'var(--s-ok)'}}>Cupom ${cupom.code} (${cupom.label}) aplicado.</span>`:null}</div>`}

/* ---------- calendário de preços ---------- */
function PrecoCalendario({d,ty,from,to,onChange}){const {settings}=useApp();const t=todayISO();const [mes,setMes]=useState(()=>(from||t).slice(0,7));const [y,m]=mes.split('-').map(Number);
  const first=new Date(y,m-1,1);const dias=new Date(y,m,0).getDate();const pad0=(first.getDay()+6)%7;const precos=[];for(let i=1;i<=dias;i++){const iso0=y+'-'+String(m).padStart(2,'0')+'-'+String(i).padStart(2,'0');precos.push([iso0,nightly(ty,iso0,settings)])}
  const vals=precos.map(p=>p[1]);const min=Math.min(...vals),max=Math.max(...vals);const nivel=v=>max===min?'eco':v<=min+(max-min)*0.33?'eco':v>=min+(max-min)*0.75?'alta':'media';
  const livre=iso0=>freeRooms(d,ty.id,iso0,addDays(iso0,1)).length>0;const navM=n=>{const x=new Date(y,m-1+n,1);setMes(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'))};
  function clicar(iso0){if(!from||(from&&to)||iso0<=from)onChange({from:iso0,to:null});else{let ok=true;for(let x=from;x<iso0;x=addDays(x,1))if(!livre(x))ok=false;if(!ok)return toast('Há noites sem quarto livre nesse período.');onChange({from,to:iso0})}}
  const curto=v=>v>=1000?(v/1000).toFixed(1).replace('.',',')+' mil':String(Math.round(v));
  return html`<div className="card stack tight cal"><div className="row between nowrap"><button type="button" className="icon-btn sm" aria-label="Mês anterior" onClick=${()=>navM(-1)} disabled=${mes<=t.slice(0,7)}><${Icon} n="back" s=${16}/></button><b className="cal-mes">${(m=>m.charAt(0).toUpperCase()+m.slice(1))(first.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))}</b><button type="button" className="icon-btn sm" aria-label="Próximo mês" onClick=${()=>navM(1)}><${Icon} n="next" s=${16}/></button></div>
    <div className="cal-grid">${['S','T','Q','Q','S','S','D'].map((x,i)=>html`<span key=${'h'+i} className="cal-h">${x}</span>`)}${Array.from({length:pad0}).map((_,i)=>html`<span key=${'p'+i}></span>`)}
      ${precos.map(([iso0,v])=>{const passado=iso0<t;const lv=!passado&&livre(iso0);const sel=iso0===from||iso0===to;const meio=from&&to&&iso0>from&&iso0<to;
        return html`<button type="button" key=${iso0} className=${'cal-d '+(passado?'off':!lv?'cheio':nivel(v))+(sel?' sel':'')+(meio?' meio':'')} disabled=${passado||(!lv&&!(from&&!to&&iso0>from))} onClick=${()=>clicar(iso0)} aria-label=${fdate(iso0)+' · '+money(v)+(lv?'':' · lotado')}><span>${+iso0.slice(8)}</span><small>${passado?'':lv?curto(v):'lotado'}</small></button>`})}</div>
    <div className="legend"><span><i className="cal-eco"></i>Econômico</span><span><i className="cal-media"></i>Médio</span><span><i className="cal-alta"></i>Alta procura</span><span><i className="cal-sel"></i>Sua estadia</span></div>
    <span className="tiny muted">${from&&!to?'Agora toque no dia da saída.':'Toque no dia da chegada e depois no dia da saída. Preço por noite em reais.'}</span></div>`}

/* ---------- "você e mais N pessoas estão vendo este quarto" ----------
   Conta de verdade as outras abas/janelas abertas neste aparelho (BroadcastChannel).
   Como a demonstração roda sem servidor, soma um número simulado (DEMO_PRESENCA).
   Na versão com Supabase, troque pela presença em tempo real do banco. */
const DEMO_PRESENCA=true;
function usePresenca(chave){const [outros,setOutros]=useState(0);
  useEffect(()=>{let bc=null;const id=uid();const vistos={};let vivo=true;
    try{bc=new BroadcastChannel('tatuyu-presenca')}catch(e){}
    const ping=()=>{try{bc&&bc.postMessage({id,chave,at:Date.now()})}catch(e){}};
    const conta=()=>{const agora=Date.now();let n=0;for(const k in vistos)if(agora-vistos[k]<12000)n++;let sim=0;if(DEMO_PRESENCA){let h=0;const slot=Math.floor(Date.now()/600000);for(const ch of chave+slot)h=(h*31+ch.charCodeAt(0))>>>0;sim=h%5}if(vivo)setOutros(n+sim)};
    if(bc)bc.onmessage=e=>{const m=e.data||{};if(m.chave===chave&&m.id!==id){vistos[m.id]=m.at;if(m.fim)delete vistos[m.id];conta()}};
    ping();conta();const t1=setInterval(()=>{ping();conta()},5000);
    return()=>{vivo=false;clearInterval(t1);try{bc&&bc.postMessage({id,chave,fim:true});bc&&bc.close()}catch(e){}}},[chave]);
  return outros}
function PessoasVendo({ty}){const n=usePresenca('quarto:'+ty.id);if(!n)return null;
  return html`<div className="vendo"><span className="vendo-dot"></span><span>Você e mais <b>${n} pessoa${n>1?'s':''}</b> ${n>1?'estão':'está'} vendo este quarto agora</span></div>`}

/* ---------- avaliações: média por quarto e vitrine no site ---------- */
function avaliacoesDoTipo(d,tyId){const nums=new Set((d.rooms||[]).filter(r=>r.typeId===tyId).map(r=>String(r.number)));return (d.reviews||[]).filter(r=>!r.private&&(r.typeId===tyId||nums.has(String(r.room))))}
function NotaQuarto({d,ty}){const rv=avaliacoesDoTipo(d,ty.id);if(!rv.length)return html`<p className="small muted">Ainda sem avaliações neste tipo de quarto.</p>`;const m=rv.reduce((s,r)=>s+eqAvg(r.notes),0)/rv.length;
  return html`<div className="stack tight"><div className="row nowrap" style=${{gap:8}}><${Stars} n=${m}/><b>${m.toFixed(1).replace('.',',')}</b><span className="small muted">${rv.length} avaliaç${rv.length>1?'ões':'ão'} verificada${rv.length>1?'s':''}</span></div>
    ${rv.slice(0,2).map(r=>html`<div key=${r.id} className="note small" style=${{flexDirection:'column',gap:4}}><span>“${r.comment}”</span><span className="tiny muted">${(r.guestName||'').split(' ')[0]} · ${fdate(iso(new Date(r.at)))}</span></div>`)}</div>`}
function AvaliacoesSite(){const {d}=useApp();const rv=(d.reviews||[]).filter(r=>!r.private).sort((a,b)=>b.at-a.at);const m=rv.length?rv.reduce((s,r)=>s+eqAvg(r.notes),0)/rv.length:0;const [todas,setTodas]=useState(false);
  return html`<section className="s-sec s-in" id="avaliacoes"><span className="eyebrow">Avaliações verificadas</span><div className="row between" style=${{alignItems:'flex-end'}}><h2>O que dizem nossos hóspedes</h2>
      <div className="row" style=${{gap:14,alignItems:'center'}}>${rv.length?html`<div className="row nowrap" style=${{gap:8}}><${Stars} n=${m}/><b className="big">${m.toFixed(1).replace('.',',')}</b><span className="small muted">de 5 · ${rv.length} avaliaç${rv.length>1?'ões':'ão'}</span></div>`:null}<div className="row" style=${{gap:8}}><${BotaoReclamarSite}/><${BotaoAvaliarSite}/></div></div></div>
    ${rv.length?html`<div className="s-grid">${rv.slice(0,todas?rv.length:3).map(r=>html`<div key=${r.id} className="card stack tight"><${Stars} n=${eqAvg(r.notes)}/><p className="small">“${r.comment}”</p><span className="tiny muted">${(r.guestName||'').split(' ')[0]} · quarto ${r.room||'—'}</span>${r.reply?html`<div className="note tiny"><span><b>Resposta do hotel:</b> ${r.reply}</span></div>`:null}</div>`)}</div>
      ${rv.length>3?html`<div className="row" style=${{justifyContent:'flex-end',marginTop:14}}><button className="btn" onClick=${()=>setTodas(!todas)}>${todas?'Ver menos':'Ver mais ('+(rv.length-3)+')'}</button></div>`:null}`
    :html`<div className="card empty">Ainda não há avaliações. Seja o primeiro a avaliar!</div>`}</section>`}

/* botão "Avaliar" do site: hóspede logado dá estrelas e escreve o comentário */
function BotaoAvaliarSite(){const {d,me,go}=useApp();const [open,setOpen]=useState(false);const t=todayISO();
  const hosp=!!(me&&me.role==='hospede');
  const minhas=hosp?(d.reservations||[]).filter(r=>r.guestId===me.id&&(r.status==='hospedado'||r.status==='finalizada'||(r.status==='confirmada'&&r.checkin<=t))).sort((a,b)=>a.checkin<b.checkin?1:-1):[];
  const res=minhas.find(r=>!(d.reviews||[]).some(v=>v.reservationId===r.id));
  function clicar(){if(!hosp){toast('Entre na sua conta de hóspede para avaliar.');go('hospede');window.scrollTo(0,0);return}
    if(!minhas.length)return toast('A avaliação fica liberada depois do check-in da sua estadia.');
    if(!res)return toast('Você já avaliou a sua estadia. Obrigado!');setOpen(true)}
  return html`<button className="btn btn-gold" onClick=${clicar}><${Icon} n="star" s=${16}/>Avaliar</button>${open&&res?html`<${AvaliarSiteModal} res=${res} onClose=${()=>setOpen(false)}/>`:null}`}

const NOTA_TXT=['','Muito ruim','Ruim','Regular','Muito bom','Excelente'];
function AvaliarSiteModal({res,onClose}){const {d,me}=useApp();const [n,setN]=useState(0);const [hover,setHover]=useState(0);const [txt,setTxt]=useState('');const [priv,setPriv]=useState(false);const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
  async function enviar(){if(!n)return setErr('Toque nas estrelas para dar a sua nota.');if(txt.trim().length<5)return setErr('Escreva um comentário sobre a estadia.');setBusy(true);
    try{await Store.add('reviews',{guestId:me.id,guestName:me.name,reservationId:res.id,room:res.roomNumber,typeId:res.typeId,notes:{limpeza:n,atendimento:n,gastronomia:n,lazer:n,custo:n},comment:txt.trim(),private:priv,at:Date.now()});
      audit(me,'Avaliou a estadia '+(res.code||'')+' pelo site ('+n+' estrelas)');await bonusPontos(d,me.id,'avaliacao',res.id);toast(priv?'Obrigado! Sua avaliação foi enviada para a direção.':'Obrigado! Sua avaliação já aparece no site.');onClose()}
    catch(e){setErr('Não foi possível enviar. Tente de novo.');setBusy(false)}}
  const ver=hover||n;
  return html`<${Modal} title="Avaliar minha estadia" onClose=${onClose}><p className="small muted">${res.typeName||''} · quarto ${res.roomNumber||'—'} · ${fdate(res.checkin)} a ${fdate(res.checkout)}</p>
    <div className="stack tight" style=${{alignItems:'center',padding:'6px 0'}}><div className="row nowrap" style=${{gap:4}} role="radiogroup" aria-label="Sua nota" onMouseLeave=${()=>setHover(0)}>${[1,2,3,4,5].map(v=>html`<button key=${v} type="button" className="estrela estrela-g" aria-label=${v+' de 5 estrelas'} aria-pressed=${ver>=v} onMouseEnter=${()=>setHover(v)} onClick=${()=>{setN(v);setErr('')}}>★</button>`)}</div><span className="small b" style=${{minHeight:20,color:'var(--heading)'}}>${ver?NOTA_TXT[ver]:'Toque nas estrelas'}</span></div>
    <${Field} label="Seu comentário" id="avs-t"><textarea id="avs-t" rows="4" maxLength=${600} value=${txt} onChange=${e=>setTxt(e.target.value)} placeholder="Conte como foi: quarto, atendimento, café da manhã, lazer…"></textarea><//>
    <label className="check"><input type="checkbox" checked=${priv} onChange=${e=>setPriv(e.target.checked)}/>Enviar só para a direção (não aparece no site)</label>
    ${err?html`<div className="err" role="alert">${err}</div>`:null}
    <button className="btn btn-gold btn-lg" disabled=${busy} onClick=${enviar}>${busy?'Enviando…':'Enviar avaliação'}</button><//>`}
function BotaoAvaliar({res}){const {d}=useApp();const [open,setOpen]=useState(false);const feita=(d.reviews||[]).find(r=>r.reservationId===res.id);
  if(feita)return html`<span className="tiny muted">Avaliada ★ ${eqAvg(feita.notes).toFixed(1).replace('.',',')}</span>`;
  return html`<button className="btn btn-sm btn-gold" onClick=${()=>setOpen(true)}><${Icon} n="star" s=${14}/>Avaliar estadia</button>${open?html`<${AvaliarEstadia} res=${res} onClose=${()=>setOpen(false)}/>`:null}`}
function AvaliarEstadia({res,onClose}){const {d,me}=useApp();const [n,setN]=useState({limpeza:5,atendimento:5,gastronomia:5,lazer:5,custo:5});const [txt,setTxt]=useState('');const [priv,setPriv]=useState(false);
  async function enviar(){if(!txt.trim())return toast('Conte em poucas palavras como foi a estadia.');await safe(Store.add('reviews',{guestId:me.id,guestName:me.name,reservationId:res.id,room:res.roomNumber,typeId:res.typeId,notes:n,comment:txt.trim(),private:priv,at:Date.now()}));audit(me,'Avaliou a estadia '+res.code);toast('Obrigado pela avaliação!');await bonusPontos(d,me.id,'avaliacao',res.id);onClose()}
  return html`<${Modal} title=${'Avaliar · '+res.typeName} onClose=${onClose}><p className="small muted">${fdate(res.checkin)} – ${fdate(res.checkout)} · quarto ${res.roomNumber}</p>
    ${AV_CRIT.map(([k,l])=>html`<div key=${k} className="row between nowrap"><span className="small">${l}</span><div className="row nowrap" style=${{gap:2}} role="radiogroup" aria-label=${l}>${[1,2,3,4,5].map(v=>html`<button key=${v} type="button" className="estrela" aria-label=${v+' de 5'} aria-pressed=${n[k]>=v} onClick=${()=>setN(Object.assign({},n,{[k]:v}))}>★</button>`)}</div></div>`)}
    <${Field} label="Seu comentário" id="av-t"><textarea id="av-t" value=${txt} onChange=${e=>setTxt(e.target.value)} placeholder="O que você mais gostou? O que podemos melhorar?"></textarea><//>
    <label className="check"><input type="checkbox" checked=${priv} onChange=${e=>setPriv(e.target.checked)}/>Enviar só para a direção (não aparece no site)</label>
    <button className="btn btn-gold" onClick=${enviar}>Enviar avaliação</button><//>`}

/* ---------- voo e transfer ---------- */
function VooCard({res}){const {d,me}=useApp();const v=res.flight||{};const [edit,setEdit]=useState(!res.flight);const [f,setF]=useState({cia:v.cia||'',num:v.num||'',origem:v.origem||'',chegada:v.chegada||(res.checkin+'T14:00'),partida:v.partida||(res.checkout+'T15:00')});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const tr=(d.tours||[]).find(x=>x.cat==='transfer'&&x.active);const jaTem=(d.tourBookings||[]).some(b=>b.reservationId===res.id&&b.tourId===(tr||{}).id&&b.status!=='cancelado');
  async function salvar(){if(!f.cia.trim()||!f.num.trim())return toast('Informe a companhia e o número do voo.');await safe(Store.update('reservations',res.id,{flight:Object.assign({},f,{cia:f.cia.trim(),num:f.num.trim().toUpperCase(),origem:f.origem.trim()})}));audit(me,'Cadastrou o voo '+f.num+' na reserva '+res.code);setEdit(false);toast('Voo salvo. A recepção e o concierge já sabem do seu horário.')}
  async function transfer(){if(!tr)return;const hora=(f.chegada||'').slice(11,16)||tr.time;await safe(Store.add('tourBookings',{tourId:tr.id,tourName:tr.name,reservationId:res.id,guestName:res.guestName,room:res.roomNumber,date:(f.chegada||res.checkin).slice(0,10),time:hora,people:(res.adults||1)+(res.kids||0),total:tr.price,status:'confirmado',flight:f.cia+' '+f.num+' · chega '+hora,at:Date.now(),by:'Hóspede'}));
    await safe(Store.add('charges',{reservationId:res.id,amount:tr.price,desc:tr.name,category:'passeios',pontuado:true,at:Date.now()}));if(res.guestId)await ganharPontos(res.guestId,Math.floor(tr.price||0),'Transfer: '+tr.name,'compras');audit(me,'Pediu transfer do aeroporto pela reserva '+res.code);toast('Transfer agendado para a chegada do seu voo.')}
  return html`<div className="card stack tight"><div className="row between nowrap"><span className="b row nowrap" style=${{gap:8}}><${Icon} n="send" s=${18}/>Seu voo</span>${!edit&&res.flight?html`<button className="link small" onClick=${()=>setEdit(true)}>Editar</button>`:null}</div>
    ${edit?html`<div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Companhia" id="vo-c"><input id="vo-c" value=${f.cia} onChange=${set('cia')} placeholder="Ex.: LATAM"/><//><${Field} label="Nº do voo" id="vo-n"><input id="vo-n" value=${f.num} onChange=${set('num')} placeholder="Ex.: LA3402"/><//></div>
      <${Field} label="Saindo de" id="vo-o"><input id="vo-o" value=${f.origem} onChange=${set('origem')} placeholder="Ex.: São Paulo (GRU)"/><//>
      <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Chegada em Manaus" id="vo-a"><input id="vo-a" type="datetime-local" value=${f.chegada} onChange=${set('chegada')}/><//><${Field} label="Volta" id="vo-p"><input id="vo-p" type="datetime-local" value=${f.partida} onChange=${set('partida')}/><//></div>
      <button className="btn btn-gold" onClick=${salvar}>Salvar voo</button>`
    :html`<span className="small">${v.cia} ${v.num}${v.origem?' · de '+v.origem:''}</span><span className="tiny muted">Chega ${fdate(v.chegada.slice(0,10))} às ${v.chegada.slice(11,16)} · volta ${fdate((v.partida||'').slice(0,10))} às ${(v.partida||'').slice(11,16)}</span>
      ${tr?(jaTem?html`<span className="pill s-ok" style=${{alignSelf:'flex-start'}}>Transfer do aeroporto agendado</span>`:html`<button className="btn btn-sm" style=${{alignSelf:'flex-start'}} onClick=${transfer}>Pedir transfer do aeroporto · ${money(tr.price)}</button>`):null}`}</div>`}


/* ---------- pontos: estadia, compras e aproveitamento ---------- */
const PONTOS_CAT={estadia:['Estadia','key'],compras:['Compras','bag'],aproveitamento:['Aproveitamento','star'],uso:['Pontos usados','gift']};
const PONTOS_BONUS={checkin:[50,'Check-in digital'],passeio:[80,'Passeio agendado'],recreacao:[30,'Atividade de recreação'],avaliacao:[100,'Avaliação da estadia'],pedidoNota:[20,'Avaliou um pedido do room service']};
const PONTOS_REGRAS=[['estadia','1 ponto por real em diárias','Creditado no check-out de cada estadia.'],['compras','1 ponto por real em compras','Room service, passeios, pacotes, transfer e consumos. Creditado na hora da compra.'],['aproveitamento','Bônus por aproveitar o hotel','Check-in digital +50 · passeio agendado +80 · recreação +30 · avaliar a estadia +100 · avaliar um pedido +20.']];
function pontosSaldo(userId){let v=0;const un=Store.sub('users',l=>{const u=l.find(x=>x.id===userId);v=u?(u.points||0):0});if(typeof un==='function')un();return v}
async function ganharPontos(userId,pts,desc,cat,extra){pts=Math.round(pts||0);if(!userId||!pts)return 0;const saldo=pontosSaldo(userId);const novo=Math.max(0,saldo+pts);
  await Store.update('users',userId,{points:novo});await Store.add('pontosMov',Object.assign({userId,pts,desc,cat:cat||(pts<0?'uso':'compras'),at:Date.now()},extra||{}));return pts}
/* bônus de aproveitamento: no máximo uma vez por motivo e reserva (passeio: uma vez por agendamento) */
async function bonusPontos(d,userId,tipo,ref){const b=PONTOS_BONUS[tipo];if(!b||!userId)return 0;const chave=tipo+':'+(ref||'');
  if((d.pontosMov||[]).some(x=>x.userId===userId&&x.bonus===chave))return 0;const pts=await ganharPontos(userId,b[0],b[1],'aproveitamento',{bonus:chave});if(pts)toast('+'+pts+' pontos · '+b[1]);return pts}

/* ---------- pontos e milhas ---------- */
function pontosMovs(d,me){const mv=(d.pontosMov||[]).filter(x=>x.userId===me.id);const fin=(d.reservations||[]).filter(r=>r.guestId===me.id&&r.status==='finalizada'&&!mv.some(x=>x.reservationId===r.id&&x.pts>0));
  return mv.concat(fin.map(r=>({id:'r'+r.id,pts:Math.floor(r.total||0),cat:'estadia',desc:'Estadia '+r.code+' · '+r.typeName,at:r.checkoutAt||new Date(r.checkout+'T12:00:00').getTime()}))).sort((a,b)=>b.at-a.at)}
function CarteiraPontos(){const {d,me}=useApp();const [ver,setVer]=useState(false);const [regras,setRegras]=useState(false);const mv=pontosMovs(d,me);
  const catDe=x=>x.cat||(x.pts<0?'uso':/^Estadia/.test(x.desc||'')?'estadia':'compras');
  const soma=c=>mv.filter(x=>catDe(x)===c&&x.pts>0).reduce((s,x)=>s+x.pts,0);const usados=-mv.filter(x=>x.pts<0).reduce((s,x)=>s+x.pts,0);
  return html`<div className="card stack"><div className="row between"><div className="stack tight" style=${{gap:0}}><span className="b">De onde vêm seus pontos</span><span className="tiny muted">Você junta pontos com a estadia, com as compras e aproveitando o hotel.</span></div></div>
    <div className="pts-grid">${['estadia','compras','aproveitamento'].map(c=>html`<div key=${c} className="pts-cat"><span className="row nowrap" style=${{gap:6}}><${Icon} n=${PONTOS_CAT[c][1]} s=${16}/><span className="small b">${PONTOS_CAT[c][0]}</span></span><b className="num">+${soma(c).toLocaleString('pt-BR')}</b></div>`)}</div>
    ${usados?html`<span className="tiny muted">Pontos já usados: ${usados.toLocaleString('pt-BR')} · 100 pontos = R$ 5 de desconto, passeios ou upgrades.</span>`:html`<span className="tiny muted">Use: 100 pontos = R$ 5 de desconto na reserva (até 20%), passeios inteiros ou upgrades.</span>`}
    <div className="row"><button className="link small" onClick=${()=>setRegras(!regras)}>${regras?'Fechar':'Como ganhar pontos'}</button><button className="link small" onClick=${()=>setVer(!ver)}>${ver?'Fechar extrato':'Ver extrato'}</button></div>
    ${regras?html`<div className="stack tight">${PONTOS_REGRAS.map(([c,t,s])=>html`<div key=${c} className="row nowrap" style=${{alignItems:'flex-start',gap:10}}><span className="mt-ic"><${Icon} n=${PONTOS_CAT[c][1]} s=${16}/></span><div className="grow"><div className="small b">${PONTOS_CAT[c][0]}: ${t}</div><div className="tiny muted">${s}</div></div></div>`)}</div>`:null}
    ${ver?(mv.length?mv.slice(0,20).map(x=>html`<div key=${x.id} className="line-item small"><span><span className="pill tiny s-blk" style=${{marginRight:6}}>${PONTOS_CAT[catDe(x)][0]}</span>${x.desc}<span className="muted"> · ${fdate(iso(new Date(x.at)))}</span></span><b className="num" style=${{color:x.pts>=0?'var(--s-ok)':'var(--s-sujo)'}}>${x.pts>=0?'+':''}${x.pts.toLocaleString('pt-BR')}</b></div>`):html`<span className="small muted">Ainda não há movimentos.</span>`):null}</div>`}

/* ---------- passeios para o hóspede (reais ou pontos) ---------- */
function PasseiosHospede(){const {d,me}=useApp();const tours=(d.tours||[]).filter(x=>x.active&&x.cat!=='transfer');const [sel,setSel]=useState(null);
  const minhas=(d.tourBookings||[]).filter(b=>(d.reservations||[]).some(r=>r.id===b.reservationId&&r.guestId===me.id)&&b.status!=='cancelado').sort((a,b)=>a.date<b.date?-1:1);
  return html`<h2>Passeios e experiências</h2>${minhas.length?html`<div className="stack tight">${minhas.map(b=>html`<div key=${b.id} className="card row nowrap" style=${{padding:12}}><div className="grow"><div className="small b">${b.tourName}</div><div className="tiny muted">${fdate(b.date)} · ${b.time} · ${b.people} pessoa${b.people>1?'s':''}${b.pagoPontos?' · pago com '+b.pagoPontos.toLocaleString('pt-BR')+' pontos':''}</div></div><span className=${'pill '+(b.status==='concluido'?'s-ok':'s-vist')}>${b.status==='concluido'?'Realizado':'Agendado'}</span></div>`)}</div>`:null}
    <div className="stack tight">${tours.map(x=>html`<div key=${x.id} className="card row nowrap" style=${{padding:12}}><div className="grow"><div className="small b">${x.name}</div><div className="tiny muted">${x.duration} · saída ${x.time}</div></div><div className="stack tight" style=${{alignItems:'flex-end',gap:2}}><b className="small num">${x.price?money(x.price):'Grátis'}</b>${x.points?html`<span className="tiny muted">ou ${x.points.toLocaleString('pt-BR')} pts</span>`:null}<button className="btn btn-sm btn-gold" onClick=${()=>setSel(x)}>Agendar</button></div></div>`)}</div>
    ${sel?html`<${AgendarPasseioHospede} tour=${sel} onClose=${()=>setSel(null)}/>`:null}`}
function AgendarPasseioHospede({tour,onClose}){const {d,me}=useApp();const t=todayISO();const stays=(d.reservations||[]).filter(r=>r.guestId===me.id&&ACTIVE(r)).sort((a,b)=>a.checkin<b.checkin?-1:1);const st=stays[0];
  const [f,setF]=useState({date:st?(st.checkin>t?st.checkin:t):t,people:'',pag:'conta'});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const temP=(parseInt(f.people)||0)>=1;const ppl=Math.max(1,parseInt(f.people)||1);const total=r2((tour.price||0)*ppl);const pts=(tour.points||0)*ppl;const saldo=me.points||0;
  async function ok(){if(!st)return toast('Você precisa de uma reserva ativa para agendar.');if(!temP)return toast('Escolha quantas pessoas vão no passeio.');if(f.date<st.checkin||f.date>st.checkout)return toast('Escolha um dia durante a sua estadia ('+fdate(st.checkin)+' a '+fdate(st.checkout)+').');
    if(f.pag==='pontos'&&saldo<pts)return toast('Pontos insuficientes: você tem '+saldo.toLocaleString('pt-BR')+'.');
    await safe(Store.add('tourBookings',{tourId:tour.id,tourName:tour.name,reservationId:st.id,guestName:me.name,room:st.roomNumber,date:f.date,time:tour.time,people:ppl,total:f.pag==='pontos'?0:total,pagoPontos:f.pag==='pontos'?pts:null,status:'confirmado',at:Date.now(),by:'Hóspede'}));
    if(f.pag==='pontos'&&pts>0){await safe(Store.update('users',me.id,{points:saldo-pts}));await safe(Store.add('pontosMov',{userId:me.id,pts:-pts,desc:'Passeio: '+tour.name,at:Date.now()}))}
    else if(total>0){await safe(Store.add('charges',{reservationId:st.id,amount:total,desc:tour.name+' ('+ppl+' pessoa'+(ppl>1?'s':'')+')',category:'passeios',pontuado:true,at:Date.now()}));await ganharPontos(me.id,Math.floor(total),'Passeio: '+tour.name,'compras')}
    await bonusPontos(d,me.id,'passeio',tour.id+'@'+f.date);
    audit(me,'Agendou '+tour.name+' ('+(f.pag==='pontos'?pts+' pontos':money(total))+')');toast('Passeio agendado!');onClose()}
  return html`<${Modal} title=${tour.name} onClose=${onClose}>${!st?html`<div className="note">Faça uma reserva para agendar passeios durante a estadia.</div>`:null}
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Dia" id="ph-d"><input id="ph-d" type="date" min=${st?st.checkin:t} max=${st?st.checkout:''} value=${f.date} onChange=${set('date')}/><//><${Field} label="Quantas pessoas vão?" id="ph-p"><input id="ph-p" type="number" inputMode="numeric" min="1" max="12" placeholder="Ex.: 2" list="ph-p-l" value=${f.people} onChange=${e=>setF(Object.assign({},f,{people:e.target.value.replace(/\D/g,'').slice(0,2)}))}/><datalist id="ph-p-l">${[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>html`<option key=${n} value=${n}></option>`)}</datalist><//></div>
    <h3>Pagamento</h3>
    <label className=${'pay-opt'+(f.pag==='conta'?' on':'')}><input type="radio" name="pp" checked=${f.pag==='conta'} onChange=${()=>setF(Object.assign({},f,{pag:'conta'}))}/><span className="grow stack tight" style=${{gap:0}}><span className="b">Na conta do quarto${temP?' · '+money(total):''}</span><span className="tiny muted">Paga no check-out</span></span></label>
    ${pts?html`<label className=${'pay-opt'+(f.pag==='pontos'?' on':'')}><input type="radio" name="pp" checked=${f.pag==='pontos'} onChange=${()=>setF(Object.assign({},f,{pag:'pontos'}))}/><span className="grow stack tight" style=${{gap:0}}><span className="b">Com pontos · ${pts.toLocaleString('pt-BR')} pts</span><span className="tiny muted">Você tem ${saldo.toLocaleString('pt-BR')} pontos</span></span></label>`:null}
    ${!temP?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>Escolha quantas pessoas vão para liberar o agendamento.</span>`:null}<button className="btn btn-gold" disabled=${!st||!temP} onClick=${ok}>Confirmar agendamento</button><//>`}

/* ---------- auxílio recreativo ---------- */
const RECREA=[['Monitoria para crianças','Kids Club, piscina infantil ou atividades'],['Empréstimo de equipamentos','Bola, raquetes, boias, bicicleta'],['Reserva de quadra','Quadra esportiva ou salão de jogos'],['Atividade personalizada','Aniversário, surpresa ou programação especial']];
function RecreacaoBotao({stay}){const [open,setOpen]=useState(false);const pode=stay&&ACTIVE(stay);
  return html`<button className="card row nowrap recrea-btn" disabled=${!pode} onClick=${()=>setOpen(true)}><span className="mt-ic"><${Icon} n="sparkle" s=${18}/></span><span className="grow stack tight" style=${{gap:0,textAlign:'left'}}><span className="b">Pedir auxílio recreativo</span><span className="tiny muted">${pode?'Monitoria infantil, equipamentos, quadra ou algo especial':'Disponível com uma reserva ativa'}</span></span><${Icon} n="next" s=${16}/></button>${open?html`<${RecreacaoModal} stay=${stay} onClose=${()=>setOpen(false)}/>`:null}`}
function RecreacaoModal({stay,onClose}){const {d,me}=useApp();const t=todayISO();const [f,setF]=useState({tipo:RECREA[0][0],dia:stay.checkin>t?stay.checkin:t,hora:'15:00',pessoas:'2',obs:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  async function enviar(){await safe(Store.add('concierge',{kind:'recreacao',desc:f.tipo+' · '+fdate(f.dia)+' às '+f.hora+' · '+f.pessoas+' pessoa(s)'+(f.obs.trim()?' · '+f.obs.trim():''),room:stay.roomNumber,status:'aberto',by:'Hóspede · '+me.name,at:Date.now()}));audit(me,'Pediu auxílio recreativo: '+f.tipo);toast('Pedido enviado! A equipe de lazer vai confirmar com você.');await bonusPontos(d,me.id,'recreacao',stay.id+'@'+f.dia+'@'+f.tipo);onClose()}
  return html`<${Modal} title="Auxílio recreativo" onClose=${onClose}>
    ${RECREA.map(([l,s])=>html`<label key=${l} className=${'pay-opt'+(f.tipo===l?' on':'')}><input type="radio" name="rc" checked=${f.tipo===l} onChange=${()=>setF(Object.assign({},f,{tipo:l}))}/><span className="grow stack tight" style=${{gap:0}}><span className="b">${l}</span><span className="tiny muted">${s}</span></span></label>`)}
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Dia" id="rc-d"><input id="rc-d" type="date" min=${stay.checkin} max=${stay.checkout} value=${f.dia} onChange=${set('dia')}/><//><${Field} label="Horário" id="rc-h"><input id="rc-h" type="time" value=${f.hora} onChange=${set('hora')}/><//><${Field} label="Pessoas" id="rc-p"><input id="rc-p" type="number" min="1" max="20" value=${f.pessoas} onChange=${set('pessoas')}/><//></div>
    <${Field} label="Observação (opcional)" id="rc-o"><input id="rc-o" value=${f.obs} onChange=${set('obs')} placeholder="Ex.: idades das crianças"/><//>
    <button className="btn btn-gold" onClick=${enviar}>Enviar pedido</button><//>`}

/* ---------- idiomas: português, inglês e espanhol (site e área do hóspede) ---------- */
const IDIOMAS=[['pt','PT','Português'],['en','EN','English'],['es','ES','Español']];
const I18N={
 'Quartos':['Rooms','Habitaciones'],'Experiências':['Experiences','Experiencias'],'Ofertas':['Offers','Ofertas'],'Localização':['Location','Ubicación'],'Minha reserva':['My booking','Mi reserva'],'Reservar':['Book','Reservar'],
 'Uma estadia no coração da Amazônia':['A stay in the heart of the Amazon','Una estadía en el corazón de la Amazonía'],'Ver disponibilidade':['Check availability','Ver disponibilidad'],
 'Suítes com varanda, café da manhã incluso e a estadia inteira no celular: check-in digital, chave no app e room service sem fila.':['Suites with balcony, breakfast included and your whole stay on your phone: digital check-in, app key and room service with no wait.','Suites con balcón, desayuno incluido y toda la estadía en el celular: check-in digital, llave en la app y room service sin filas.'],
 'Check-in':['Check-in','Entrada'],'Check-out':['Check-out','Salida'],'Adultos':['Adults','Adultos'],'Crianças':['Children','Niños'],'Buscar':['Search','Buscar'],'Acomodações':['Rooms','Alojamiento'],'Quartos e suítes':['Rooms and suites','Habitaciones y suites'],
 'Ver quarto':['View room','Ver habitación'],'a partir de':['from','desde'],'/noite':['/night','/noche'],'Comodidades':['Amenities','Comodidades'],'Políticas':['Policies','Políticas'],'Confirmar e pagar':['Confirm and pay','Confirmar y pagar'],
 'Forma de pagamento':['Payment method','Forma de pago'],'Total':['Total','Total'],'Voltar':['Back','Volver'],'Confirmar reserva':['Confirm booking','Confirmar reserva'],'Cupom de desconto':['Discount code','Cupón de descuento'],'Aplicar':['Apply','Aplicar'],
 'Pix':['Pix (instant)','Pix (instantáneo)'],'Cartão de crédito':['Credit card','Tarjeta de crédito'],'Pagar no hotel':['Pay at the hotel','Pagar en el hotel'],'Pague na chegada':['Pay on arrival','Pague a la llegada'],'Em até 6× sem juros':['Up to 6 interest-free installments','Hasta 6 cuotas sin interés'],
 'O que dizem nossos hóspedes':['What our guests say','Lo que dicen nuestros huéspedes'],'Avaliações verificadas':['Verified reviews','Opiniones verificadas'],'Perto do hotel':['Near the hotel','Cerca del hotel'],
 'Reservar':['Book','Reservar'],'Estadia':['Stay','Estadía'],'Serviços':['Services','Servicios'],'Chat':['Chat','Chat'],'Explorar':['Explore','Explorar'],'Seu voo':['Your flight','Tu vuelo'],'Salvar voo':['Save flight','Guardar vuelo'],
 'Pontos e milhas':['Points and miles','Puntos y millas'],'Ver extrato':['View statement','Ver extracto'],'Passeios e experiências':['Tours and experiences','Paseos y experiencias'],'Agendar':['Book','Reservar'],
 'Pedir auxílio recreativo':['Request recreation help','Pedir ayuda recreativa'],'Avaliar estadia':['Rate your stay','Calificar estadía'],'Outras reservas':['Other bookings','Otras reservas'],'Room service':['Room service','Room service'],
 'Chave digital':['Digital key','Llave digital'],'Conta do quarto':['Room bill','Cuenta de la habitación'],'Voucher digital':['Digital voucher','Voucher digital'],'Ofertas exclusivas':['Exclusive offers','Ofertas exclusivas'],
 'Entrar':['Sign in','Entrar'],'Criar conta de hóspede':['Create guest account','Crear cuenta de huésped'],'Senha':['Password','Contraseña'],'E-mail':['Email','Correo'],'← Voltar ao site':['← Back to site','← Volver al sitio'],
 'Área da equipe':['Staff area','Área del personal'],'Sair':['Sign out','Salir'],'Para quando é a sua próxima estadia?':['When is your next stay?','¿Cuándo es tu próxima estadía?']};
if(typeof I18N_MAIS!=='undefined')Object.assign(I18N,I18N_MAIS);
let IDIOMA=(()=>{try{return localStorage.getItem('tatuyu_lang')||'pt'}catch(e){return 'pt'}})();
/* traduz um texto: 1) dicionário, 2) regras com números (I18N_RX), 3) por partes (" · " e " → "), 4) sem enfeites (setas, ícones) */
let _cache=new Map();
function _trTexto(s){if(IDIOMA==='pt'||!s)return s;if(_cache.has(s))return _cache.get(s);const r=_trCalc(s);_cache.set(s,r);return r}
function _trCalc(s){const en=IDIOMA==='en';const d=I18N[s];if(d)return d[en?0:1];
  if(typeof I18N_RX!=='undefined')for(const [rx,f] of I18N_RX){const m=s.match(rx);if(m){const r=f(m,en,_trTexto);if(r!=null)return r}}
  for(const sep of [' · ',' → ']){if(s.includes(sep)){const p=s.split(sep);const t=p.map(x=>{const k=x.trim();return k?x.replace(k,()=>_trTexto(k)):x});if(t.some((x,j)=>x!==p[j]))return t.join(sep)}}
  const m=s.match(/^([^\p{L}\d"(]*)(.*?)([^\p{L}\d".)!?…]*)$/u);if(m&&(m[1]||m[3])&&m[2]){const t=_trTexto(m[2]);if(t!==m[2])return m[1]+t+m[3]}
  return s}
const _naEquipe=()=>(location.hash||'').startsWith('#equipe');
const _orig=new WeakMap();
function _traduzNo(n){if(n.nodeType!==3)return;const pai=n.parentNode;if(!pai||/^(SCRIPT|STYLE|TEXTAREA)$/.test(pai.nodeName)||(pai.closest&&pai.closest('.lang-sel')))return;
  let o=_orig.get(n);const cur=n.nodeValue;if(!o||cur!==o.last){o={base:cur,last:cur};_orig.set(n,o)}
  const k=o.base.trim();const alvo=IDIOMA==='pt'||!k||_naEquipe()?o.base:o.base.replace(k,()=>_trTexto(k));o.last=alvo;if(cur!==alvo)n.nodeValue=alvo}
const _ATTRS=['placeholder','title','aria-label'];const _origA=new WeakMap();
function _traduzAttrs(el){if(el.nodeType!==1)return;let o=_origA.get(el);
  for(const a of _ATTRS){const cur=el.getAttribute(a);if(cur==null)continue;if(!o){o={};_origA.set(el,o)}let r=o[a];if(!r||cur!==r.last){r={base:cur,last:cur};o[a]=r}
    const k=r.base.trim();const alvo=IDIOMA==='pt'||!k||_naEquipe()?r.base:_trTexto(k);r.last=alvo;if(cur!==alvo)el.setAttribute(a,alvo)}}
function _traduzTudo(raiz){raiz=raiz||document.body;const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))_traduzNo(n);
  if(raiz.nodeType===1){_traduzAttrs(raiz);raiz.querySelectorAll('[placeholder],[title],[aria-label]').forEach(_traduzAttrs)}}
let _obs=null;function iniciarIdioma(){if(_obs||!document.body)return;_obs=new MutationObserver(ms=>{if(IDIOMA==='pt')return;ms.forEach(m=>{if(m.type==='characterData')_traduzNo(m.target);else if(m.type==='attributes')_traduzAttrs(m.target);else m.addedNodes.forEach(a=>a.nodeType===3?_traduzNo(a):_traduzTudo(a))})});
  _obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:_ATTRS});window.addEventListener('hashchange',()=>setTimeout(()=>_traduzTudo(),0));document.documentElement.lang=IDIOMA==='pt'?'pt-BR':IDIOMA;_traduzTudo()}
function trocarIdioma(l){IDIOMA=l;_cache=new Map();try{localStorage.setItem('tatuyu_lang',l)}catch(e){}document.documentElement.lang=l==='pt'?'pt-BR':l;_traduzTudo()}
iniciarIdioma();
function LangBtn({onBrand}){const [l,setL]=useState(IDIOMA);useEffect(()=>{iniciarIdioma()},[]);
  return html`<label className=${'lang-sel notranslate'+(onBrand?' on-brand':'')} translate="no" title="Idioma / Language / Idioma"><span className="sr">Idioma</span><select translate="no" className="notranslate" value=${l} onChange=${e=>{setL(e.target.value);trocarIdioma(e.target.value)}}>${IDIOMAS.map(([k,s,n])=>html`<option key=${k} value=${k}>${s} · ${n}</option>`)}</select></label>`}
