/* Hotel Tatuyu: avaliações e reclamações SOBRE os hóspedes, feitas pela equipe.
   Todos os setores podem avaliar um hóspede (nota de 1 a 5) ou registrar uma reclamação
   sobre ele (barulho, dano no quarto, falta de respeito...). O histórico do hóspede fica
   visível para a equipe. O gerente vê tudo e encerra as reclamações.
   Carregado depois do equipe.js e antes do app.js. */

const AH_MOTIVOS=['Barulho ou festa fora de hora','Dano ou sujeira excessiva no quarto','Falta de respeito com a equipe','Problema com pagamento ou conta','Fumou em área proibida','Não respeitou as regras da piscina ou do bar','Levou objetos do hotel','Outro motivo'];
const AH_ST={aberta:['Aberta','sujo'],resolvida:['Encerrada','ok']};

/* a página entra em todos os setores do painel */
(()=>{if(typeof SETOR_PAGES==='undefined')return;Object.keys(SETOR_PAGES).forEach(k=>{if(!SETOR_PAGES[k].includes('feedback'))SETOR_PAGES[k].splice(1,0,'feedback')});
  if(typeof NAV_ACESSO!=='undefined')Object.keys(NAV_ACESSO).forEach(k=>{NAV_ACESSO[k].feedback='responde'})})();

/* exemplos (fictícios) */
EXTRA_SEED.avalHospedes={
  ah1:{id:'ah1',tipo:'reclamacao',motivo:'Barulho ou festa fora de hora',guestName:'Bruno Teles',room:105,texto:'Som alto no quarto depois da meia-noite. Os vizinhos do 104 e 106 reclamaram.',setor:'governanca',by:'Governança',status:'aberta',at:Date.now()-5*3600000},
  ah2:{id:'ah2',tipo:'avaliacao',nota:5,guestName:'Julia Ramos',room:201,texto:'Muito educada com a equipe e deixou o quarto organizado.',setor:'cozinha',by:'Cozinha / A&B',at:Date.now()-26*3600000},
  ah3:{id:'ah3',tipo:'reclamacao',motivo:'Falta de respeito com a equipe',guestName:'Marcos Lima',room:402,texto:'Gritou com a recepcionista no check-in por causa da fila.',setor:'recepcao',by:'Recepção',status:'resolvida',at:Date.now()-3*86400000,fecho:'Hóspede foi advertido pela gerência e pediu desculpas.'},
  ah4:{id:'ah4',tipo:'avaliacao',nota:2,guestName:'Bruno Teles',room:105,texto:'Deixou toalhas molhadas no chão e restos de comida pelo quarto.',setor:'governanca',by:'Governança',at:Date.now()-30*3600000}};

function fbMeuSetor(me){if(!me)return null;if(me.role==='superadmin'||me.setor==='admin_rede')return 'todos';return me.setor||null}
function fbAbertas(d,me){const s=fbMeuSetor(me);return (d.avalHospedes||[]).filter(r=>r.tipo==='reclamacao'&&r.status!=='resolvida'&&(s==='todos'||s==='gerente'||r.setor===s)).length}
const ahNomeSetor=me=>(me&&me.setor&&typeof SETOR_L!=='undefined'&&SETOR_L[me.setor])||(me&&me.name)||'Equipe';
const ahEstrelas=n=>'★'.repeat(n)+'☆'.repeat(5-n);

/* ---------- área da equipe: avaliar hóspedes e reclamar deles ---------- */
function FeedbackSetor(){const {d,me}=useApp();const meu=fbMeuSetor(me);const ver=meu==='todos'||meu==='gerente';
  const [aba,setAba]=useState('todas');const [quem,setQuem]=useState(ver?'todos':'meu');const [nova,setNova]=useState(null);const [fecho,setFecho]=useState({});const [busca,setBusca]=useState('');
  const todos=(d.avalHospedes||[]).filter(r=>r.tipo).sort((a,b)=>(a.status==='aberta'?0:1)-(b.status==='aberta'?0:1)||b.at-a.at);
  const base=todos.filter(r=>quem==='todos'||r.setor===meu);
  const lista=base.filter(r=>(aba==='todas'||(aba==='reclamacoes'?r.tipo==='reclamacao':r.tipo==='avaliacao'))&&(!busca.trim()||(r.guestName||'').toLowerCase().includes(busca.trim().toLowerCase())));
  /* resumo por hóspede (todas as anotações da equipe) */
  const porH={};todos.forEach(r=>{const k=(r.guestName||'').trim();if(!k)return;const o=porH[k]||(porH[k]={nome:k,room:r.room,notas:[],recl:0});if(r.tipo==='avaliacao'&&r.nota)o.notas.push(r.nota);if(r.tipo==='reclamacao')o.recl++});
  const hosp=Object.values(porH).map(o=>Object.assign(o,{media:o.notas.length?o.notas.reduce((a,b)=>a+b,0)/o.notas.length:0})).sort((a,b)=>b.recl-a.recl||a.media-b.media);
  const atencao=hosp.filter(o=>o.recl>=2||(o.media&&o.media<=2));
  const notas=base.filter(r=>r.tipo==='avaliacao'&&r.nota);const media=notas.length?notas.reduce((a,r)=>a+r.nota,0)/notas.length:0;
  async function encerrar(r){const txt=(fecho[r.id]||'').trim();if(!txt)return toast('Escreva o que foi feito antes de encerrar.');
    await safe(Store.update('avalHospedes',r.id,{status:'resolvida',fecho:txt,fechoBy:ahNomeSetor(me),fechoAt:Date.now()}));audit(me,'Encerrou a reclamação sobre '+r.guestName);setFecho(Object.assign({},fecho,{[r.id]:''}));toast('Reclamação encerrada.')}
  return html`<div className="stack"><p className="muted small">Aqui a equipe avalia os hóspedes e registra reclamações sobre eles (barulho, dano no quarto, falta de respeito…). Todos os setores podem anotar, e o histórico ajuda a equipe a saber como cada hóspede se comporta.</p>
    <div className="row" style=${{gap:8}}><button className="btn btn-gold" onClick=${()=>setNova('avaliacao')}><${Icon} n="star" s=${16}/>Avaliar um hóspede</button><button className="btn" onClick=${()=>setNova('reclamacao')}><${Icon} n="chat" s=${16}/>Reclamar de um hóspede</button></div>
    <div className="kpis"><${EqKpi} lbl="Nota média dada aos hóspedes" v=${media?media.toFixed(1).replace('.',',')+' / 5':'—'}/><${EqKpi} lbl="Reclamações abertas" v=${base.filter(r=>r.tipo==='reclamacao'&&r.status!=='resolvida').length}/><${EqKpi} lbl="Avaliações feitas" v=${base.filter(r=>r.tipo==='avaliacao').length}/><${EqKpi} lbl="Hóspedes que pedem atenção" v=${atencao.length} tone=${atencao.length?'var(--terra)':null}/></div>
    ${atencao.length?html`<div className="card stack tight"><span className="b">Hóspedes que pedem atenção</span><span className="tiny muted">Duas ou mais reclamações, ou nota média 2 ou menor.</span>${atencao.map(o=>html`<div key=${o.nome} className="line-item small"><span><b>${o.nome}</b> <span className="muted">· quarto ${o.room||'—'}</span></span><span>${o.recl} ${o.recl===1?'reclamação':'reclamações'}${o.media?' · nota '+o.media.toFixed(1).replace('.',','):''}</span></div>`)}</div>`:null}
    <div className="row between"><${EqChips} value=${aba} onChange=${setAba} opts=${[['todas','Todas',lista.length&&aba==='todas'?lista.length:undefined],['reclamacoes','Reclamações'],['avaliacoes','Avaliações']]}/>
      ${ver?null:html`<${EqChips} value=${quem} onChange=${setQuem} opts=${[['meu','Do meu setor'],['todos','De toda a equipe']]}/>`}</div>
    <input aria-label="Buscar hóspede" placeholder="Buscar pelo nome do hóspede" value=${busca} onChange=${e=>setBusca(e.target.value)}/>
    <div className="cards">${lista.map(r=>html`<div key=${r.id} className="card stack tight"><div className="row between nowrap"><div><div className="b">${r.guestName}</div><span className="tiny muted">Quarto ${r.room||'—'} · ${fdt(r.at)} · por ${r.by||'Equipe'}</span></div>
        ${r.tipo==='avaliacao'?html`<span className=${'pill '+(r.nota>=4?'s-ok':r.nota>=3?'s-vist':'s-sujo')} style=${{letterSpacing:1}}>${ahEstrelas(r.nota)}</span>`:html`<span className=${'pill s-'+AH_ST[r.status||'aberta'][1]}>${AH_ST[r.status||'aberta'][0]}</span>`}</div>
      <span className="tiny b" style=${{color:'var(--gold-text)'}}>${r.tipo==='avaliacao'?'Avaliação':'Reclamação · '+(r.motivo||'')}</span>${r.texto?html`<p className="small">“${r.texto}”</p>`:null}
      ${r.fecho?html`<div className="note small"><${Icon} n="check" s=${16}/><span><b>O que foi feito:</b> ${r.fecho}${r.fechoBy?html`<br/><span className="tiny muted">${r.fechoBy}</span>`:null}</span></div>`:null}
      ${r.tipo==='reclamacao'&&r.status!=='resolvida'&&(ver||r.setor===meu)?html`<textarea aria-label="O que foi feito" placeholder="O que foi feito (ex.: hóspede advertido, cobrança do dano lançada na conta)" value=${fecho[r.id]||''} onChange=${e=>setFecho(Object.assign({},fecho,{[r.id]:e.target.value}))}></textarea><button className="btn btn-sm btn-gold" style=${{alignSelf:'flex-start'}} onClick=${()=>encerrar(r)}>Encerrar reclamação</button>`:null}</div>`)}</div>
    ${!lista.length?html`<div className="empty">Nada registrado aqui ainda.</div>`:null}
    ${nova?html`<${NovaAvalHospede} tipo=${nova} onClose=${()=>setNova(null)}/>`:null}</div>`}

/* ---------- formulário: avaliar ou reclamar de um hóspede ---------- */
function NovaAvalHospede({tipo:tipoIni,onClose}){const {d,me}=useApp();
  const res=(d.reservations||[]).filter(r=>r.guestName&&['hospedado','confirmada','finalizada'].includes(r.status)).sort((a,b)=>(a.status==='hospedado'?0:1)-(b.status==='hospedado'?0:1));
  const opcoes=[];const vistos={};res.forEach(r=>{const k=r.guestName+'|'+(r.roomNumber||'');if(vistos[k])return;vistos[k]=1;opcoes.push(r)});
  const [f,setF]=useState({tipo:tipoIni,res:'',nome:'',quarto:'',nota:0,motivo:AH_MOTIVOS[0],texto:''});const set=(k,v)=>setF(Object.assign({},f,{[k]:v}));const [busy,setBusy]=useState(false);
  const sel=opcoes.find(r=>r.id===f.res);
  async function ok(){const nome=sel?sel.guestName:f.nome.trim();if(!nome)return toast('Escolha o hóspede ou escreva o nome.');
    if(f.tipo==='avaliacao'&&!f.nota)return toast('Dê uma nota de 1 a 5 estrelas.');if(f.tipo==='reclamacao'&&f.texto.trim().length<10)return toast('Conte o que aconteceu (pelo menos 10 letras).');setBusy(true);
    try{await Store.add('avalHospedes',{tipo:f.tipo,nota:f.tipo==='avaliacao'?f.nota:null,motivo:f.tipo==='reclamacao'?f.motivo:null,texto:f.texto.trim(),guestName:nome,guestId:sel?sel.guestId||null:null,reservationId:sel?sel.id:null,room:sel?sel.roomNumber||null:(f.quarto||null),setor:me.setor||'gerente',by:ahNomeSetor(me),status:f.tipo==='reclamacao'?'aberta':null,at:Date.now()});
      audit(me,(f.tipo==='avaliacao'?'Avaliou o hóspede ':'Registrou reclamação sobre ')+nome);toast(f.tipo==='avaliacao'?'Avaliação salva.':'Reclamação registrada.');onClose()}catch(e){toast('Não foi possível salvar. Tente de novo.');setBusy(false)}}
  return xPortal(html`<${Modal} title=${f.tipo==='avaliacao'?'Avaliar um hóspede':'Reclamar de um hóspede'} onClose=${onClose}>
    <${EqChips} value=${f.tipo} onChange=${v=>set('tipo',v)} opts=${[['avaliacao','Avaliação'],['reclamacao','Reclamação']]}/>
    <${Field} label="Hóspede" id="ah-r"><select id="ah-r" value=${f.res} onChange=${e=>set('res',e.target.value)}><option value="">Outro (escrever o nome)</option>${opcoes.map(r=>html`<option key=${r.id} value=${r.id}>${r.guestName} · quarto ${r.roomNumber||'—'}${r.status==='hospedado'?' · hospedado agora':''}</option>`)}</select><//>
    ${sel?null:html`<div className="fin-campos"><${Field} label="Nome do hóspede" id="ah-n"><input id="ah-n" value=${f.nome} onChange=${e=>set('nome',e.target.value)}/><//><${Field} label="Quarto (opcional)" id="ah-q"><input id="ah-q" inputMode="numeric" value=${f.quarto} onChange=${e=>set('quarto',e.target.value.replace(/\D/g,'').slice(0,4))}/><//></div>`}
    ${f.tipo==='avaliacao'?html`<div className="stack tight"><span className="small b">Nota do hóspede</span><div className="row" style=${{gap:4}}>${[1,2,3,4,5].map(n=>html`<button type="button" key=${n} className="btn btn-sm" aria-label=${n+' de 5'} aria-pressed=${f.nota===n} style=${{fontSize:22,color:n<=f.nota?'var(--gold)':'var(--muted)',minWidth:44}} onClick=${()=>set('nota',n)}>★</button>`)}</div><span className="tiny muted">1 = deu muito trabalho · 5 = hóspede exemplar</span></div>`
      :html`<${Field} label="Motivo" id="ah-m"><select id="ah-m" value=${f.motivo} onChange=${e=>set('motivo',e.target.value)}>${AH_MOTIVOS.map(m=>html`<option key=${m} value=${m}>${m}</option>`)}</select><//>`}
    <${Field} label=${f.tipo==='avaliacao'?'Comentário (opcional)':'O que aconteceu'} id="ah-t"><textarea id="ah-t" rows="4" maxLength="600" placeholder=${f.tipo==='avaliacao'?'Ex.: educado com a equipe, deixou o quarto organizado':'Ex.: som alto no quarto depois da meia-noite'} value=${f.texto} onChange=${e=>set('texto',e.target.value)}></textarea><//>
    <span className="tiny muted">Só a equipe do hotel vê isto. O hóspede não vê.</span>
    <button className="btn btn-gold" disabled=${busy} onClick=${ok}>${busy?'Salvando…':f.tipo==='avaliacao'?'Salvar avaliação':'Registrar reclamação'}</button><//>`)}

/* o botão de reclamação do site foi retirado: quem avalia e reclama é a equipe */
function BotaoReclamarSite(){return null}
