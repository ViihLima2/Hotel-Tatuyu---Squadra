/* Hotel Tatuyu: achados e perdidos do hóspede, arquivos de teste no check-in e
   contador de pessoas vendo o app. Carregado antes do app.js. */

/* ---------- pessoas vendo o app (número de exemplo que muda a cada hora) ---------- */
function vendoAppBase(){const slot=Math.floor(Date.now()/3600000);let h=2166136261;for(const c of 'tatuyu-app-'+slot){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return 18+(h%47)}   // entre 18 e 64
function AppVendo({claro}){const extra=usePresenca('app');const [,tique]=useState(0);
  useEffect(()=>{const t=setInterval(()=>tique(x=>x+1),60000);return()=>clearInterval(t)},[]);   // confere a virada da hora
  const n=vendoAppBase()+extra;
  return html`<div className=${'vendo vendo-app'+(claro?' claro':'')} role="status"><span className="vendo-dot"></span><span><b>${n} pessoas</b> estão vendo o app agora</span></div>`}

/* ---------- check-in: arquivos de teste (para não precisar enviar documentos de verdade) ---------- */
const ARQ_TESTE_INFO={front:['documento-teste-frente.png','FRENTE'],back:['documento-teste-verso.png','VERSO'],selfie:['selfie-teste.png','SELFIE']};
function arqTesteImg(k){const [,rot]=ARQ_TESTE_INFO[k];const selfie=k==='selfie';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" rx="16" fill="#1f3b33"/><rect x="8" y="8" width="304" height="184" rx="12" fill="none" stroke="#d9a96a" stroke-width="2" stroke-dasharray="6 5"/>`+
    (selfie?`<circle cx="160" cy="82" r="34" fill="#d9a96a"/><rect x="104" y="122" width="112" height="44" rx="22" fill="#d9a96a"/>`
      :`<rect x="24" y="40" width="80" height="100" rx="8" fill="#d9a96a"/><circle cx="64" cy="76" r="18" fill="#1f3b33"/><rect x="40" y="102" width="48" height="26" rx="10" fill="#1f3b33"/><rect x="120" y="48" width="170" height="12" rx="6" fill="#9fb7ad"/><rect x="120" y="72" width="130" height="12" rx="6" fill="#9fb7ad"/><rect x="120" y="96" width="150" height="12" rx="6" fill="#9fb7ad"/><rect x="120" y="120" width="100" height="12" rx="6" fill="#9fb7ad"/>`)+
    `<text x="160" y="186" text-anchor="middle" font-family="Arial" font-size="15" font-weight="700" fill="#ffffff">ARQUIVO DE TESTE · ${rot}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
const arqTeste=k=>({name:ARQ_TESTE_INFO[k][0],size:2048,teste:true,url:arqTesteImg(k)});
/* guarda só o nome, o tamanho e se é teste (a imagem fica só na tela) */
const arqLimpo=docs=>{const o={};for(const k in docs)if(docs[k])o[k]={name:docs[k].name,size:docs[k].size,teste:!!docs[k].teste};return o};
function ArqPrevia({docs}){const ks=['front','back','selfie'].filter(k=>docs[k]);if(!ks.length)return null;const L={front:'Frente',back:'Verso',selfie:'Selfie'};
  return html`<div className="arq-previa">${ks.map(k=>{const f=docs[k];const img=f.url&&(f.teste||/^image\//.test(f.tipo||''));return html`<figure key=${k}>${img?html`<img src=${f.url} alt=${L[k]+': '+f.name}/>`:html`<div className="arq-pdf"><${Icon} n="receipt" s=${26}/></div>`}<figcaption><b>${L[k]}</b> · ${f.name}${f.teste?html` <span className="pill s-gold tiny">teste</span>`:null}</figcaption></figure>`})}</div>`}

/* ---------- achados e perdidos: o hóspede avisa e conversa com o hotel ---------- */
const PERD_ST={aberto:['Recebido','vist'],procurando:['Procurando','gold'],encontrado:['Encontrado!','ok'],devolvido:['Devolvido','ok'],nao_encontrado:['Não encontrado','blk']};
const PERD_LOCAIS=['No quarto','Restaurante','Piscina','Academia','Spa','Recepção / lobby','Estacionamento','Passeio ou transfer','Não sei'];
const perdAbertos=d=>(d.lostReports||[]).filter(x=>x.status==='aberto'||x.status==='procurando').length;
const perdNovasDoHotel=(x,quem)=>{const m=(x.msgs||[]);const ult=m[m.length-1];return !!(ult&&ult.de!==quem)};
function PerdConversa({x,quem,nome}){const [txt,setTxt]=useState('');const msgs=x.msgs||[];
  async function enviar(e){e.preventDefault();const t=txt.trim();if(!t)return;await safe(Store.update('lostReports',x.id,{msgs:msgs.concat([{de:quem,nome,txt:t.slice(0,600),at:Date.now()}]),atualizadoEm:Date.now()}));setTxt('')}
  return html`<div className="perd-msgs">${msgs.map((m,k)=>html`<div key=${k} className=${'perd-msg '+(m.de===quem?'eu':'outro')}><span className="tiny muted">${m.de==='hotel'?'Hotel Tatuyu'+(m.nome?' · '+m.nome:''):m.nome||'Hóspede'} · ${ago(m.at)}</span><span className="small">${m.txt}</span></div>`)}
    <form className="row nowrap" onSubmit=${enviar}><label className="sr" htmlFor=${'pm-'+x.id}>Escrever mensagem</label><input id=${'pm-'+x.id} placeholder=${quem==='hotel'?'Responder ao hóspede…':'Escrever para o hotel…'} value=${txt} onChange=${e=>setTxt(e.target.value)} style=${{flex:1}}/><button className="btn btn-gold btn-sm" disabled=${!txt.trim()}>Enviar</button></form></div>`}

function PerdidosHospede({stay}){const {d,me}=useApp();const t=todayISO();
  const meus=(d.lostReports||[]).filter(x=>x.guestId===me.id).sort((a,b)=>(b.atualizadoEm||b.at)-(a.atualizadoEm||a.at));
  const vazio={item:'',local:PERD_LOCAIS[0],quando:t,desc:''};const [f,setF]=useState(vazio);const [abrir,setAbrir]=useState(!meus.length);const [ver,setVer]=useState(null);const [busy,setBusy]=useState(false);
  const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  async function enviar(e){e.preventDefault();if(f.item.trim().length<2)return toast('Diga o que você perdeu.');if(!f.quando)return toast('Informe quando foi.');setBusy(true);
    const at=Date.now();const txt='Perdi: '+f.item.trim()+'. Onde: '+f.local+'. Quando: '+fdate(f.quando)+'.'+(f.desc.trim()?' Detalhes: '+f.desc.trim():'');
    await safe(Store.add('lostReports',{guestId:me.id,guestName:me.name,guestEmail:me.email||'',guestPhone:me.phone||'',reservationId:stay?stay.id:null,room:stay?stay.roomNumber:null,item:f.item.trim().slice(0,80),local:f.local,quando:f.quando,desc:f.desc.trim().slice(0,400),status:'aberto',msgs:[{de:'hospede',nome:me.name,txt,at}],at,atualizadoEm:at}));
    setBusy(false);audit(me,'Avisou que perdeu: '+f.item.trim());toast('Aviso enviado! A governança vai procurar e responder aqui.');setF(vazio);setAbrir(false)}
  return html`<div className="stack">
    <div className="note"><${Icon} n="search" s=${18}/><span>Perdeu alguma coisa no hotel? Conte o que foi e onde. A equipe procura, responde por aqui e guarda o item por até 90 dias.</span></div>
    ${abrir?html`<form className="card stack" onSubmit=${enviar}><h3>Avisar que perdi algo</h3>
      <${Field} label="O que você perdeu?" id="pd-i"><input id="pd-i" maxLength=${80} placeholder="Ex.: óculos de sol, carregador, brinco" value=${f.item} onChange=${set('item')}/><//>
      <div className="fin-campos"><${Field} label="Onde acha que perdeu?" id="pd-l"><select id="pd-l" value=${f.local} onChange=${set('local')}>${PERD_LOCAIS.map(l=>html`<option key=${l}>${l}</option>`)}</select><//>
        <${Field} label="Quando?" id="pd-q"><input id="pd-q" type="date" max=${t} value=${f.quando} onChange=${set('quando')}/><//></div>
      <${Field} label="Como ele é? (cor, marca, detalhes)" id="pd-d"><textarea id="pd-d" rows="3" maxLength=${400} placeholder="Ex.: estojo preto da Ray-Ban, lente espelhada" value=${f.desc} onChange=${set('desc')}></textarea><//>
      <div className="row">${meus.length?html`<button type="button" className="btn" onClick=${()=>setAbrir(false)}>Cancelar</button>`:null}<button className="btn btn-gold grow" disabled=${busy}>${busy?'Enviando…':'Enviar aviso'}</button></div></form>`
      :html`<button className="btn btn-gold btn-lg" onClick=${()=>setAbrir(true)}><${Icon} n="plus"/>Avisar que perdi algo</button>`}
    ${meus.length?html`<h3>Meus avisos</h3>${meus.map(x=>{const novo=perdNovasDoHotel(x,'hospede');return html`<div key=${x.id} className="card stack tight">
      <button className="row nowrap perd-topo" onClick=${()=>setVer(ver===x.id?null:x.id)} aria-expanded=${ver===x.id}><span className="mt-ic"><${Icon} n="search" s=${18}/></span><span className="grow stack tight" style=${{gap:2,textAlign:'left'}}><span className="b small">${x.item}${novo?html` <span className="pill s-gold tiny">Resposta nova</span>`:null}</span><span className="tiny muted">${x.local} · ${fdate(x.quando)} · ${(x.msgs||[]).length} mensage${(x.msgs||[]).length>1?'ns':'m'}</span></span><${Pill} map=${PERD_ST} v=${x.status}/></button>
      ${x.status==='encontrado'?html`<div className="tiny" style=${{color:'var(--s-ok)'}}>Achamos! Retire na recepção com um documento com foto.</div>`:null}
      ${ver===x.id?html`<${PerdConversa} x=${x} quem="hospede" nome=${me.name}/>`:null}</div>`})}`:null}</div>`}

/* lado da equipe: avisos que chegaram dos hóspedes (fica no topo de Achados e perdidos) */
function PerdidosAvisos(){const {d,me}=useApp();const [tab,setTab]=useState('abertos');const [ver,setVer]=useState(null);
  const all=(d.lostReports||[]).slice().sort((a,b)=>(b.atualizadoEm||b.at)-(a.atualizadoEm||a.at));
  const ab=x=>x.status==='aberto'||x.status==='procurando';const list=all.filter(x=>tab==='todos'||(tab==='abertos'?ab(x):!ab(x)));
  async function mudar(x,st){const msg={procurando:'Recebemos seu aviso e já estamos procurando.',encontrado:'Encontramos o seu item! Retire na recepção com um documento com foto.',devolvido:'Item devolvido. Obrigado!',nao_encontrado:'Procuramos, mas ainda não encontramos. Se aparecer, avisamos aqui.'}[st];
    await safe(Store.update('lostReports',x.id,{status:st,msgs:(x.msgs||[]).concat(msg?[{de:'hotel',nome:me.name,txt:msg,at:Date.now()}]:[]),atualizadoEm:Date.now()}));audit(me,'Aviso de perdido "'+x.item+'": '+PERD_ST[st][0]);toast('Situação atualizada e hóspede avisado.')}
  return html`<section className="card stack"><div className="row between"><h2>Avisos dos hóspedes</h2><span className="pill s-gold">${all.filter(ab).length} em aberto</span></div>
    <span className="small muted">O que os hóspedes dizem que perderam. Responda por aqui: a mensagem aparece para o hóspede no app.</span>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['abertos','Em aberto',all.filter(ab).length],['fechados','Resolvidos'],['todos','Todos',all.length]]}/>
    ${list.map(x=>{const novo=perdNovasDoHotel(x,'hotel');return html`<div key=${x.id} className="card stack tight" style=${{background:'var(--bg)'}}>
      <button className="row nowrap perd-topo" onClick=${()=>setVer(ver===x.id?null:x.id)} aria-expanded=${ver===x.id}><span className="grow stack tight" style=${{gap:2,textAlign:'left'}}><span className="b small">${x.item}${novo?html` <span className="pill s-gold tiny">Mensagem nova</span>`:null}</span><span className="tiny muted">${x.guestName}${x.room?' · quarto '+x.room:''} · ${x.local} · ${fdate(x.quando)}${x.desc?' · '+x.desc:''}</span></span><${Pill} map=${PERD_ST} v=${x.status}/></button>
      ${ver===x.id?html`<div className="row" style=${{flexWrap:'wrap',gap:6}}>${['procurando','encontrado','devolvido','nao_encontrado'].filter(s=>s!==x.status).map(s=>html`<button key=${s} className="btn btn-sm" onClick=${()=>mudar(x,s)}>${PERD_ST[s][0]}</button>`)}</div>
        <${PerdConversa} x=${x} quem="hotel" nome=${me.name}/>`:null}</div>`})}
    ${!list.length?html`<div className="empty small">Nenhum aviso aqui.</div>`:null}</section>`}
