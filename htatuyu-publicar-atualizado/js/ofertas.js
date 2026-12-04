/* Hotel Tatuyu: pacotes (viagem aérea + hotel e passeios por dia), promoções
   (família, casal, criança até 12 anos, aniversariante, fim de semana) e área de lazer.
   Carregado depois do hospede.js e antes do app.js. */

/* ---------- dados de exemplo ---------- */
EXTRA_SEED.pacotes={
  pk_v1:{id:'pk_v1',tipo:'viagem',ativo:true,ordem:1,nome:'Aéreo + hotel · Amazônia essencial',noites:3,tipoQuarto:'t_superior',img:'exp-piscina',
    origens:{'São Paulo (GRU)':1290,'Rio de Janeiro (GIG)':1340,'Brasília (BSB)':990,'Belo Horizonte (CNF)':1190,'Recife (REC)':1250},
    inclui:['Passagem aérea ida e volta','3 noites com café da manhã','Transfer aeroporto ↔ hotel','Passeio de barco ao Encontro das Águas']},
  pk_v2:{id:'pk_v2',tipo:'viagem',ativo:true,ordem:2,nome:'Aéreo + hotel · Suíte Vista Rio Negro',noites:4,tipoQuarto:'t_suite',img:'exp-spa',
    origens:{'São Paulo (GRU)':2490,'Rio de Janeiro (GIG)':2560,'Brasília (BSB)':2190,'Belo Horizonte (CNF)':2390,'Porto Alegre (POA)':2690},
    inclui:['Passagem aérea ida e volta','4 noites na suíte com vista para o rio','Transfer aeroporto ↔ hotel','1 massagem relaxante no spa','Jantar de culinária amazônica']},
  pk_p1:{id:'pk_p1',tipo:'passeios',ativo:true,ordem:3,nome:'Amazônia em 3 dias',minNoites:2,porPessoa:690,img:'exp-familia',
    roteiro:['Passeio de barco ao Encontro das Águas','Trilha no MUSA · Museu da Amazônia','Praia privativa no Rio Negro com almoço']},
  pk_p2:{id:'pk_p2',tipo:'passeios',ativo:true,ordem:4,nome:'Aventura em 5 dias',minNoites:4,porPessoa:1190,img:'exp-piscina',
    roteiro:['Passeio de barco ao Encontro das Águas','Parque aquático','Trilha na selva com guia','Praia privativa e pôr do sol no rio','Teatro Amazonas e centro histórico']},
  pk_p3:{id:'pk_p3',tipo:'passeios',ativo:true,ordem:5,nome:'Família na Amazônia · 2 dias',minNoites:2,porPessoa:420,img:'exp-familia',
    roteiro:['Parque aquático com área infantil','Botos e comunidade ribeirinha de barco']}};
EXTRA_SEED.promocoes={
  pr1:{id:'pr1',regra:'familia',ativo:true,nome:'Família',pct:15,brinde:'Criança até 12 anos não paga cama extra',desc:'2 adultos ou mais com criança: 15% de desconto na estadia.'},
  pr2:{id:'pr2',regra:'casal',ativo:true,nome:'Casal',pct:10,brinde:'Espumante de boas-vindas no quarto',desc:'Estadia para 2 adultos: 10% de desconto e espumante.'},
  pr3:{id:'pr3',regra:'crianca',ativo:true,nome:'Criança até 12 anos',pct:8,brinde:'Kit de boas-vindas infantil e Kids Club grátis',desc:'Com crianças até 12 anos: 8% de desconto e Kids Club incluso.'},
  pr4:{id:'pr4',regra:'aniversario',ativo:true,nome:'Aniversariante',pct:20,brinde:'Bolo e decoração no quarto',desc:'Faz aniversário durante a estadia? 20% de desconto e bolo.'},
  pr5:{id:'pr5',regra:'fds',ativo:true,nome:'Fim de semana',pct:12,brinde:'Late check-out até 15h no domingo',desc:'Estadias com noite de sexta ou sábado: 12% de desconto.'}};
const PROMO_REGRA={familia:'2+ adultos com criança',casal:'2 adultos, sem crianças',crianca:'Com criança até 12 anos',aniversario:'Aniversário na estadia',fds:'Noite de sexta ou sábado'};

/* ---------- promoções: quais valem para a reserva ---------- */
function promoElegiveis(d,q,niver){const ps=(d.promocoes||[]).filter(p=>p.ativo);const a=+q.adults||0,k=+q.kids||0;let fds=false;if(q.from&&q.to)for(let x=q.from;x<q.to;x=addDays(x,1)){const w=new Date(x+'T12:00:00').getDay();if(w===5||w===6)fds=true}
  return ps.filter(p=>p.regra==='familia'?(a>=2&&k>=1):p.regra==='casal'?(a===2&&k===0):p.regra==='crianca'?k>=1:p.regra==='aniversario'?!!niver:p.regra==='fds'?fds:false).sort((x,y)=>y.pct-x.pct)}
function PromoCampo({d,q,bruto,promo,setPromo}){const [niver,setNiver]=useState(false);const [docN,setDocN]=useState(null);const [docK,setDocK]=useState(null);const temCri=(d.promocoes||[]).some(p=>p.ativo&&p.regra==='crianca')&&(+q.kids||0)>0;
  const els=promoElegiveis(d,q,niver&&!!docN).filter(p=>p.regra!=='crianca'||docK);const [esc,setEsc]=useState('auto');
  useEffect(()=>{const p=esc==='auto'?els[0]:els.find(x=>x.id===esc);setPromo(p?{id:p.id,nome:p.nome,pct:p.pct,brinde:p.brinde,off:r2(bruto*p.pct/100),comprovante:p.regra==='crianca'?docK:p.regra==='aniversario'?docN:null}:null)},[niver,docN,docK,esc,bruto,q.from,q.to,q.adults,q.kids,(d.promocoes||[]).length]);
  return html`<div className="card stack tight"><div className="row between nowrap"><span className="b">Promoções</span>${els.length?html`<span className="pill s-ok">${els.length+' '+(els.length>1?'disponíveis':'disponível')}</span>`:null}</div>
    ${els.length>1?html`<select aria-label="Escolher promoção" value=${esc} onChange=${e=>setEsc(e.target.value)}><option value="auto">A melhor para você (${els[0].nome} · ${els[0].pct}%)</option>${els.map(p=>html`<option key=${p.id} value=${p.id}>${p.nome} · ${p.pct}%</option>`)}</select>`:null}
    ${promo?html`<span className="small" style=${{color:'var(--s-ok)'}}>✓ ${promo.nome}: −${promo.pct}%${promo.brinde?' · '+promo.brinde:''}</span>`:html`<span className="small muted">Nenhuma promoção para estas datas e pessoas.</span>`}
    ${temCri?html`<${DocFicticio} id="pc-dk" label="Promoção Criança: envie o documento da criança para liberar" value=${docK} onChange=${setDocK}/>`:null}<label className="check small"><input type="checkbox" checked=${niver} onChange=${e=>setNiver(e.target.checked)}/>Faço aniversário durante a estadia</label>${niver?html`<${DocFicticio} id="pc-dn" label="Documento com foto e data de nascimento" value=${docN} onChange=${setDocN}/>`:null}
    <span className="tiny muted">As promoções não se somam entre si: vale a de maior desconto.</span></div>`}

/* ---------- área de lazer ---------- */
const LAZER=[{id:'piscina',area:'Piscina',nome:'Piscinas',icon:'sparkle',img:'exp-piscina',horario:'Todos os dias, 6h à meia-noite',desc:'Cinco piscinas: adulto com borda infinita, semiolímpica, hidromassagem e duas infantis aquecidas.'},
  {id:'spa',area:'Spa e sauna',nome:'Spa',icon:'shield',img:'exp-spa',horario:'9h às 21h · com agendamento',desc:'Massagens com óleos amazônicos, sauna seca e a vapor e sala de relaxamento.'},
  {id:'restaurante',area:'Restaurante',nome:'Restaurantes',icon:'cloche',img:'exp-restaurante',horario:'Café 6h–10h30 e 15h30–18h · Almoço 12h–15h · Jantar 19h–23h',desc:'Dois restaurantes: o Café Tatuyu (café da manhã e da tarde) e o Rio Negro (almoço e jantar de culinária amazônica).'},
  {id:'bar',area:'Bar da piscina',nome:'Bares',icon:'gift',img:'lazer-bar-piscina',horario:'Piscina 11h–19h30 · Lounge 13h–20h (com reserva)',desc:'Dois bares: o da piscina, sem reserva, e o Bar Lounge, com mesa reservada. Drinks com cupuaçu, açaí e taperebá.'},
  {id:'academia',area:'Academia',nome:'Academia',icon:'chart',img:'exp-academia',horario:'24 horas · com agendamento',desc:'Esteiras, bicicletas, musculação e aulas de alongamento ao nascer do sol.'},
  {id:'kids',area:'Brinquedoteca (Kids Club)',nome:'Área kids',icon:'users',img:'exp-kids',horario:'9h às 18h · com cadastro da criança',desc:'Kids Club com monitores, brinquedoteca, playground e recreação na piscina infantil.'}];
function lazerStatus(d,l){return (d.areaStatus||[]).find(x=>x.id===areaId(l.area)&&x.interditada)}
const LAZER_CTA={piscina:'Ver piscinas',spa:'Agendar spa',restaurante:'Ver restaurantes e cardápio',bar:'Ver bares e reservar',academia:'Agendar academia',kids:'Cadastrar criança'};
function LazerCard({l,d,acao,onAbrir}){const fe=lazerStatus(d,l);return html`<div className="card s-room lazer-card">${l.img?html`<img src=${IMG+l.img+'.jpg'} alt="" style=${{width:'100%',height:160,objectFit:'cover',display:'block'}}/>`:html`<div className="lazer-ph"><${Icon} n=${l.icon} s=${40}/></div>`}
  <div className="stack tight" style=${{padding:16}}><div className="row between nowrap"><span className="row nowrap" style=${{gap:8,color:'var(--gold-text)'}}><${Icon} n=${l.icon} s=${20}/><h3 style=${{fontSize:17,color:'var(--heading)'}}>${l.nome}</h3></span>${fe?html`<span className="pill s-sujo">Fechado hoje</span>`:html`<span className="pill s-ok">Aberto</span>`}</div>
    <p className="small muted">${l.desc}</p><span className="tiny row nowrap" style=${{gap:6}}><${Icon} n="clock" s=${14}/>${l.horario}</span>${fe&&fe.motivo?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>${fe.motivo}</span>`:null}${acao||null}${onAbrir?html`<button className="btn btn-sm" style=${{alignSelf:'flex-start',marginTop:4}} onClick=${()=>onAbrir(l)}>${LAZER_CTA[l.id]||'Ver detalhes'} →</button>`:null}</div></div>`}
function LazerSite(){const {d}=useApp();const [ab,setAb]=useState(null);const ref=useRef(null);
  useEffect(()=>{const f=e=>{const l=LAZER.find(x=>x.id===(e&&e.detail));if(l){if(ref.current)ref.current.scrollIntoView({behavior:'smooth',block:'start'});setAb(l)}};window.addEventListener('tatuyu-lazer',f);return()=>window.removeEventListener('tatuyu-lazer',f)},[]);
  return html`<span ref=${ref}></span><div className="s-grid">${LAZER.map(l=>html`<${LazerCard} key=${l.id} l=${l} d=${d} onAbrir=${setAb}/>`)}</div>${ab?html`<${LazerDetalhe} l=${ab} onClose=${()=>setAb(null)}/>`:null}`}
function LazerHospede({stay}){const {d}=useApp();const [ab,setAb]=useState(null);
  return html`<h2>Área de lazer</h2>${ab?html`<${LazerDetalhe} l=${ab} onClose=${()=>setAb(null)}/>`:null}<div className="stack tight">${LAZER.map(l=>{const fe=lazerStatus(d,l);return html`<button type="button" key=${l.id} className="card row nowrap lz-row" style=${{padding:12}} onClick=${()=>setAb(l)}><span className="mt-ic"><${Icon} n=${l.icon} s=${18}/></span><div className="grow"><div className="small b">${l.nome}</div><div className="tiny muted">${fe?'Fechado hoje'+(fe.motivo?' · '+fe.motivo:''):l.horario}</div></div>${fe?html`<span className="pill s-sujo">Fechado</span>`:html`<span className="pill s-ok">Aberto</span>`}<${Icon} n="next" s=${16}/></button>`})}</div>`}

/* ---------- pacotes e promoções: vitrine (site e app do hóspede) ---------- */
function PacoteCard({p,onEscolher}){const min=p.tipo==='viagem'?Math.min(...Object.values(p.origens||{0:0})):p.porPessoa;
  return html`<div className="card s-room"><div style=${{position:'relative'}}>${p.img?html`<img src=${IMG+p.img+'.jpg'} alt="" style=${{width:'100%',height:150,objectFit:'cover',display:'block'}}/>`:null}<span className="pill s-gold" style=${{position:'absolute',left:12,top:12}}>${p.tipo==='viagem'?'✈ Aéreo + hotel':'🌿 Passeios por dia'}</span></div>
    <div className="stack tight" style=${{padding:16}}><h3 style=${{fontSize:17}}>${p.nome}</h3>
      <span className="tiny muted">${p.tipo==='viagem'?p.noites+' noites · saindo de '+Object.keys(p.origens||{}).length+' cidades':'Para estadias de '+p.minNoites+' noites ou mais · '+p.roteiro.length+' dias de passeios'}</span>
      <ul className="small pac-lista">${(p.tipo==='viagem'?p.inclui:p.roteiro.map((r,i)=>'Dia '+(i+1)+': '+r)).map(x=>html`<li key=${x}>${x}</li>`)}</ul>
      <div className="row between" style=${{alignItems:'flex-end'}}><div><span className="tiny muted">a partir de</span><div className="b num" style=${{fontSize:20,color:'var(--heading)'}}>${money(min)}<span className="tiny muted"> /pessoa</span></div></div><button className="btn btn-gold btn-sm" onClick=${()=>onEscolher(p)}>Quero este pacote</button></div></div></div>`}
function PromoCard({p,onEscolher}){return html`<div className="card stack tight promo-card"><div className="promo-head"><span className="b" style=${{fontSize:24,color:'var(--gold-text)',whiteSpace:'nowrap'}}>${p.pct}% OFF</span><span className="pill s-vist promo-tag">${PROMO_REGRA[p.regra]||''}</span></div><h3 style=${{fontSize:17}}>${p.nome}</h3><p className="small muted">${p.desc}</p>${p.brinde?html`<span className="tiny row nowrap" style=${{gap:6,color:'var(--s-ok)'}}><${Icon} n="gift" s=${14}/>${p.brinde}</span>`:null}${p.regra==='crianca'||p.regra==='aniversario'?html`<span className="tiny muted">Precisa comprovar com documento.</span>`:null}${onEscolher?html`<button className="btn btn-gold btn-sm" style=${{alignSelf:'flex-start',marginTop:'auto'}} onClick=${()=>onEscolher(p)}>Quero esta promoção</button>`:html`<span className="tiny muted">Aplicada automaticamente ao reservar.</span>`}</div>`}
function OfertasSite({onBuscar}){const {d,me}=useApp();const [tab,setTab]=useState('viagem');const [sel,setSel]=useState(null);const pk=(d.pacotes||[]).filter(p=>p.ativo).sort((a,b)=>(a.ordem||0)-(b.ordem||0));const pr=(d.promocoes||[]).filter(p=>p.ativo);
  useOfertaPendente(d,me,setSel);
  return html`<p className="muted">Escolha um pacote ou promoção e veja na hora os quartos disponíveis (inclusive acessíveis). Nos pacotes, o quarto já está incluso: você paga o valor por pessoa.</p>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['viagem','✈ Aéreo + hotel',pk.filter(p=>p.tipo==='viagem').length],['passeios','🌿 Passeios por dia',pk.filter(p=>p.tipo==='passeios').length],['promo','% Promoções',pr.length]]}/>
    ${tab==='promo'?html`<div className="s-grid promo-grid">${pr.map(p=>html`<${PromoCard} key=${p.id} p=${p} onEscolher=${x=>setSel({promo:x})}/>`)}</div>`
      :html`<div className="s-grid">${pk.filter(p=>p.tipo===tab).map(p=>html`<${PacoteCard} key=${p.id} p=${p} onEscolher=${x=>setSel({pacote:x})}/>`)}</div>`}
    ${sel?html`<${OfertaReservar} pacote=${sel.pacote} promo=${sel.promo} onClose=${()=>setSel(null)}/>`:null}`}
function OfertasHospede(){const {d,me}=useApp();const [tab,setTab]=useState('viagem');const [sel,setSel]=useState(null);const pk=(d.pacotes||[]).filter(p=>p.ativo).sort((a,b)=>(a.ordem||0)-(b.ordem||0));const pr=(d.promocoes||[]).filter(p=>p.ativo);
  useOfertaPendente(d,me,setSel);
  return html`<h2>Pacotes e promoções</h2><${EqChips} value=${tab} onChange=${setTab} opts=${[['viagem','✈ Aéreo + hotel'],['passeios','🌿 Passeios'],['promo','% Promoções']]}/>
    ${tab==='promo'?html`<div className="stack tight">${pr.map(p=>html`<${PromoCard} key=${p.id} p=${p} onEscolher=${x=>setSel({promo:x})}/>`)}</div>`:html`<div className="stack">${pk.filter(p=>p.tipo===tab).map(p=>html`<${PacoteCard} key=${p.id} p=${p} onEscolher=${x=>setSel({pacote:x})}/>`)}</div>`}
    ${sel?html`<${OfertaReservar} pacote=${sel.pacote} promo=${sel.promo} onClose=${()=>setSel(null)}/>`:null}`}

/* ---------- gestão: pacotes e promoções (gerência) ---------- */
function GestaoOfertas(){const {d,me}=useApp();const pk=(d.pacotes||[]).slice().sort((a,b)=>(a.ordem||0)-(b.ordem||0));const pr=d.promocoes||[];const [pct,setPct]=useState({});
  const vendas=(d.reservations||[]).filter(r=>r.pacote).length+(d.charges||[]).filter(c=>c.category==='pacotes').length;const usosPromo=id=>(d.reservations||[]).filter(r=>r.promo&&r.promo.id===id).length;
  async function tgl(c,x){await safe(Store.update(c,x.id,{ativo:!x.ativo}));audit(me,(x.ativo?'Pausou ':'Ativou ')+x.nome);toast(x.ativo?'Pausado.':'Ativado.')}
  async function salvaPct(x){const v=parseInt(pct[x.id]);if(!(v>0&&v<=60))return toast('Use um desconto de 1% a 60%.');await safe(Store.update('promocoes',x.id,{pct:v}));audit(me,'Mudou a promoção '+x.nome+' para '+v+'%');toast('Promoção atualizada.')}
  return html`<div className="stack"><p className="muted small">Pacotes de viagem (aéreo + hotel), pacotes de passeios por dia e as promoções aplicadas automaticamente nas reservas.</p>
    <div className="kpis"><${EqKpi} lbl="Pacotes ativos" v=${pk.filter(p=>p.ativo).length}/><${EqKpi} lbl="Pacotes vendidos" v=${vendas}/><${EqKpi} lbl="Promoções ativas" v=${pr.filter(p=>p.ativo).length}/><${EqKpi} lbl="Reservas com promoção" v=${(d.reservations||[]).filter(r=>r.promo).length}/></div>
    <section className="card stack"><h2>Pacotes</h2><div className="table-wrap"><table><thead><tr><th>Pacote</th><th>Tipo</th><th>O que inclui</th><th>A partir de</th><th>Situação</th><th></th></tr></thead><tbody>
      ${pk.map(p=>html`<tr key=${p.id}><td><b>${p.nome}</b></td><td>${p.tipo==='viagem'?'✈ Aéreo + hotel · '+p.noites+' noites':'🌿 Passeios · mín. '+p.minNoites+' noites'}</td><td className="small">${(p.tipo==='viagem'?p.inclui:p.roteiro).join(' · ')}</td><td className="num">${money(p.tipo==='viagem'?Math.min(...Object.values(p.origens)):p.porPessoa)}</td><td><span className=${'pill '+(p.ativo?'s-ok':'s-blk')}>${p.ativo?'No site':'Pausado'}</span></td><td><button className="btn btn-sm" onClick=${()=>tgl('pacotes',p)}>${p.ativo?'Pausar':'Ativar'}</button></td></tr>`)}</tbody></table></div></section>
    <section className="card stack"><h2>Promoções</h2><div className="table-wrap"><table><thead><tr><th>Promoção</th><th>Regra</th><th>Brinde</th><th>Desconto</th><th>Usos</th><th>Situação</th><th></th></tr></thead><tbody>
      ${pr.map(p=>html`<tr key=${p.id}><td><b>${p.nome}</b></td><td className="small">${PROMO_REGRA[p.regra]}</td><td className="small">${p.brinde||'—'}</td><td><div className="row nowrap" style=${{gap:6}}><input aria-label=${'Desconto de '+p.nome} type="number" min="1" max="60" style=${{height:36,width:70}} value=${pct[p.id]!=null?pct[p.id]:p.pct} onChange=${e=>setPct(Object.assign({},pct,{[p.id]:e.target.value}))}/><span>%</span>${pct[p.id]!=null&&+pct[p.id]!==p.pct?html`<button className="btn btn-sm btn-gold" onClick=${()=>salvaPct(p)}>Salvar</button>`:null}</div></td><td className="num">${usosPromo(p.id)}</td><td><span className=${'pill '+(p.ativo?'s-ok':'s-blk')}>${p.ativo?'Ativa':'Pausada'}</span></td><td><button className="btn btn-sm" onClick=${()=>tgl('promocoes',p)}>${p.ativo?'Pausar':'Ativar'}</button></td></tr>`)}</tbody></table></div></section></div>`}
