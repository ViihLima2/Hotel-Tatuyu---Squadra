/* Hotel Tatuyu: personalização do quarto, pacotes e promoções com escolha de quarto,
   "esqueci minha senha" com código de 6 dígitos, mapa do hotel e detalhes da área de lazer
   (piscinas, spa, restaurantes, bares, academia e cadastro da área kids).
   Site fictício: códigos e documentos são simulados. Carregado antes do app.js. */

EXTRA_SEED.agendamentos={};
if(typeof CG_KIND!=='undefined')CG_KIND.lazer=['Agendamento de lazer','cal'];

/* reserva do hóspede: a estadia em andamento ou a próxima */
function minhaEstadia(d,me){if(!me||me.role!=='hospede')return null;const rs=(d.reservations||[]).filter(r=>r.guestId===me.id&&ACTIVE(r)).sort((a,b)=>a.checkin<b.checkin?-1:1);return rs.find(r=>r.status==='hospedado')||rs[0]||null}
const diasEntre=(a,b)=>{const out=[];for(let x=a;x<=b;x=addDays(x,1))out.push(x);return out};
const xHora=h=>String(h).padStart(2,'0')+':00';
function xPortal(node){return typeof ReactDOM!=='undefined'&&ReactDOM.createPortal?ReactDOM.createPortal(node,document.body):node}

/* ---------- documento fictício (promoções e área kids) ---------- */
function DocFicticio({id,label,value,onChange}){
  return html`<div className="card stack tight doc-up"><span className="small b">${label}</span>
    ${value?html`<div className="row nowrap" style=${{gap:8}}><span className="pill s-ok" style=${{maxWidth:'100%',overflow:'hidden',textOverflow:'ellipsis'}}>✓ ${value.nome}</span><button type="button" className="link small" onClick=${()=>onChange(null)}>Trocar</button></div>`
    :html`<div className="row" style=${{gap:8}}><label className="btn btn-sm" htmlFor=${id}><${Icon} n="camera" s=${16}/>Enviar arquivo</label><input id=${id} type="file" accept="image/*,.pdf" className="sr-file" onChange=${e=>{const f=e.target.files&&e.target.files[0];if(f)onChange({nome:f.name,tam:f.size,at:Date.now()});e.target.value=''}}/><button type="button" className="btn btn-sm" onClick=${()=>onChange({nome:'documento-exemplo.pdf',exemplo:true,at:Date.now()})}>Usar documento de exemplo</button></div>`}
    <span className="tiny muted">Site fictício: não envie documentos de verdade. O arquivo não sai do seu navegador; guardamos só o nome dele.</span></div>`}

/* =================== ESQUECI MINHA SENHA =================== */
function RecuperarSenha({staff,emailInicial,onClose,onLogin}){const {d}=useApp();
  const [passo,setPasso]=useState('email');const [em,setEm]=useState(emailInicial||'');const [cod,setCod]=useState('');const [dig,setDig]=useState('');const [exp,setExp]=useState(0);
  const [pw,setPw]=useState('');const [pw2,setPw2]=useState('');const [err,setErr]=useState('');const [busy,setBusy]=useState(false);const [u,setU]=useState(null);
  const regra=staff?'Pelo menos 8 caracteres.':'De 6 a 10 caracteres, com letras e números.';
  const mascara=e=>{const [a,b]=String(e).split('@');return (a.length<=2?a[0]+'*':a.slice(0,2)+'*'.repeat(Math.max(1,a.length-2)))+'@'+b};
  function gerar(x){const c=String(Math.floor(100000+Math.random()*900000));setCod(c);setExp(Date.now()+10*60000);setDig('');return c}
  function enviar(e){if(e)e.preventDefault();setErr('');const v=em.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))return setErr(staff?'Digite seu usuário completo, por exemplo nome.sobrenome@tatuyu.com.br.':'Digite o seu Gmail completo, por exemplo seunome@gmail.com.');
    const x=(d.users||[]).find(y=>(y.email||'').toLowerCase()===v);if(!x)return setErr('Não encontramos uma conta com esse '+(staff?'usuário':'e-mail')+'.');
    if(staff&&x.role==='hospede')return setErr('Esse e-mail é de hóspede. Use a entrada "Minha reserva".');if(!staff&&x.role!=='hospede')return setErr('Essa conta é da equipe. Use a Área da equipe.');
    if(x.blocked)return setErr('Este acesso está bloqueado. Fale com a gerência do hotel.');
    setU(x);gerar(x);setPasso('codigo');audit(x,'Pediu um código para trocar a senha')}
  function conferir(e){e.preventDefault();setErr('');if(Date.now()>exp)return setErr('O código expirou. Clique em "Enviar outro código".');if(dig.trim()!==cod)return setErr('Código incorreto. Confira os 6 dígitos.');setPasso('senha')}
  async function salvar(e){e.preventDefault();setErr('');if(staff?pw.length<8:!senhaValida(pw))return setErr('Senha fraca. '+regra);if(pw!==pw2)return setErr('As duas senhas não são iguais.');
    setBusy(true);try{const patch={passwordHash:await hashPw(u.id,pw),mustChangePw:false,resetRequested:false};await Store.update('users',u.id,patch);audit(u,'Trocou a senha com o código de verificação');toast('Senha trocada! Você já entrou na sua conta.');onLogin(Object.assign({},u,patch))}
    catch(x){setBusy(false);setErr('Não foi possível trocar a senha. Tente de novo.')}}
  const passos=[['email','Usuário'],['codigo','Código'],['senha','Nova senha']];const ix=passos.findIndex(p=>p[0]===passo);
  return xPortal(html`<${Modal} title="Esqueci minha senha" onClose=${onClose}>
    <div className="ped-passos" style=${{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>${passos.map(([k,l],i)=>html`<div key=${k} className=${'ped-passo'+(i===ix?' on':i<ix?' ok':'')}><span>${i<ix?'✓':i+1}</span>${l}</div>`)}</div>
    ${passo==='email'?html`<form className="stack" onSubmit=${enviar}><p className="small muted">Digite o ${staff?'seu usuário da equipe':'Gmail da sua conta'}. Vamos mandar um código de 6 dígitos para ele.</p>
        <${Field} label=${staff?'Usuário':'Gmail'} id="rs-e"><input id="rs-e" type="email" autoComplete="username" autoCapitalize="none" spellCheck=${false} placeholder=${staff?'nome.sobrenome@tatuyu.com.br':'seunome@gmail.com'} value=${em} onChange=${e=>setEm(e.target.value.toLowerCase().replace(/\s/g,''))}/><//>
        ${err&&html`<div className="err" role="alert">${err}</div>`}<button className="btn btn-gold btn-lg">Enviar código</button></form>`
    :passo==='codigo'?html`<form className="stack" onSubmit=${conferir}><p className="small">Enviamos um código para <b>${mascara(u.email)}</b>. Ele vale por 10 minutos.</p>
        <div className="card stack tight sim-mail"><span className="tiny muted row nowrap" style=${{gap:6}}><${Icon} n="send" s=${14}/>Simulação do e-mail (site fictício, nada é enviado de verdade)</span><span className="small">Seu código do ${'Hotel Tatuyu'} é</span><span className="sim-cod num">${cod}</span></div>
        <${Field} label="Código de 6 dígitos" id="rs-c"><input id="rs-c" inputMode="numeric" autoComplete="one-time-code" maxLength="6" className="num" style=${{letterSpacing:6,fontSize:20}} value=${dig} onChange=${e=>setDig(e.target.value.replace(/\D/g,'').slice(0,6))}/><//>
        ${err&&html`<div className="err" role="alert">${err}</div>`}<button className="btn btn-gold btn-lg" disabled=${dig.length!==6}>Confirmar código</button>
        <div className="row between"><button type="button" className="link small" onClick=${()=>{setErr('');setPasso('email')}}>Trocar ${staff?'usuário':'e-mail'}</button><button type="button" className="link small" onClick=${()=>{gerar(u);setErr('');toast('Enviamos um novo código.')}}>Enviar outro código</button></div></form>`
    :html`<form className="stack" onSubmit=${salvar}><p className="small muted">Código confirmado. Crie a nova senha da conta ${u.email}.</p>
        <${Field} label="Nova senha" id="rs-p" hint=${regra}><${PwInput} id="rs-p" autoComplete="new-password" value=${pw} onChange=${e=>setPw(e.target.value)}/><//>
        <${Field} label="Confirmar nova senha" id="rs-p2"><${PwInput} id="rs-p2" autoComplete="new-password" value=${pw2} onChange=${e=>setPw2(e.target.value)}/><//>
        ${pw2&&pw!==pw2?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>As senhas ainda não são iguais.</span>`:null}
        ${err&&html`<div className="err" role="alert">${err}</div>`}<button className="btn btn-gold btn-lg" disabled=${busy}>${busy?'Salvando…':'Trocar senha e entrar'}</button></form>`}
  <//>`)}

/* =================== PERSONALIZAÇÃO DO QUARTO =================== */
const PERS_TAXA=230,PERS_MAX=20;
const PERS={
  frigobar:{nome:'Frigobar',icon:'box',desc:'O que vai estar dentro do frigobar quando você chegar.',grupos:[['Bebidas',['Água mineral','Água com gás','Água de coco','Refrigerante de cola','Guaraná da Amazônia','Refrigerante zero','Suco de uva (caixinha)','Suco de cupuaçu','Cerveja artesanal','Espumante (mini)','Energético','Leite achocolatado']],['Comidinhas',['Iogurte','Chocolate ao leite','Castanha-do-pará','Mix de frutas secas','Chips de mandioca','Biscoito de polvilho','Bombons de cupuaçu','Frutas da estação']]]},
  canais:{nome:'Canais de TV',icon:'image',desc:'Escolha os canais e apps que vão estar na TV do quarto (ex.: tem criança? YouTube Kids e Discovery Kids).',grupos:[['Infantil',['YouTube Kids','Discovery Kids','Cartoon Network','Gloob','Disney Channel','Nickelodeon']],['Filmes e séries',['Netflix','Globoplay']],['Esportes',['SporTV','ESPN','Premiere']],['Notícias e documentários',['GloboNews','CNN Brasil','National Geographic','Discovery Channel','History']],['Apps',['YouTube','Spotify']]]},
  cama:{nome:'Roupa de cama',icon:'sparkle',desc:'Jogos de cama que o hotel tem para adultos e crianças.',grupos:[['Adultos',['Algodão egípcio branco','Linho natural','Floral amazônico','Listrado azul-marinho','Cinza grafite']],['Crianças',['Ratinha de laço rosa','Princesas','Super-heróis','Dinossauros','Fundo do mar','Unicórnio','Carros de corrida','Bichos da Amazônia','Astronauta']]]}};
const persCount=p=>p?Object.keys(PERS).reduce((s,k)=>s+((p[k]||[]).length),0):0;
const persValor=p=>persCount(p)>0?PERS_TAXA:0;
const persLista=p=>Object.keys(PERS).filter(k=>(p[k]||[]).length).map(k=>PERS[k].nome+': '+p[k].join(', '));
function persPendente(typeId){try{const p=JSON.parse(ls.get('tatuyu_pers')||'null');return p&&p.typeId===typeId?p:null}catch(e){return null}}

function PersonalizarQuarto({ty,inicial,onSalvar,onClose}){const [sel,setSel]=useState(()=>{const b={frigobar:[],canais:[],cama:[],obs:''};return Object.assign(b,JSON.parse(JSON.stringify(inicial||{})))});const [aba,setAba]=useState('frigobar');
  const n=persCount(sel);const cheio=n>=PERS_MAX;
  function tgl(k,it){const has=(sel[k]||[]).includes(it);if(!has&&cheio)return toast('Você chegou ao limite de '+PERS_MAX+' itens.');setSel(Object.assign({},sel,{[k]:has?sel[k].filter(x=>x!==it):[...(sel[k]||[]),it]}))}
  const c=PERS[aba];
  return xPortal(html`<${Modal} title=${'Personalizar quarto'+(ty?' · '+ty.name:'')} wide=${true} onClose=${onClose}>
    <div className="card row between pers-top"><div className="stack tight" style=${{gap:2}}><span className="b" style=${{color:'var(--heading)'}}>Taxa fixa de ${money(PERS_TAXA)}</span><span className="tiny muted">Até ${PERS_MAX} itens à sua escolha. Se não escolher nada, não paga nada.</span></div>
      <div className="pers-cont"><b className="num">${n}</b><span className="tiny">de ${PERS_MAX}</span></div></div>
    <div className="fin-barra"><i style=${{width:(n/PERS_MAX*100)+'%'}}></i></div>
    <${EqChips} value=${aba} onChange=${setAba} opts=${Object.keys(PERS).map(k=>[k,PERS[k].nome,(sel[k]||[]).length])}/>
    <p className="small muted">${c.desc}</p>
    ${c.grupos.map(([g,its])=>html`<div key=${g} className="stack tight"><span className="small b">${g}</span><div className="pers-grid">${its.map(it=>{const on=(sel[aba]||[]).includes(it);return html`<button type="button" key=${it} className=${'pers-op'+(on?' on':'')} aria-pressed=${on} disabled=${!on&&cheio} onClick=${()=>tgl(aba,it)}><span className="pers-ck">${on?'✓':''}</span>${it}</button>`})}</div></div>`)}
    <${Field} label="Recado para a governança (opcional)" id="pq-o"><input id="pq-o" maxLength="140" placeholder="Ex.: berço, alergia a amendoim, travesseiro extra" value=${sel.obs||''} onChange=${e=>setSel(Object.assign({},sel,{obs:e.target.value}))}/><//>
    <div className="line-item b" style=${{fontSize:16,color:'var(--heading)'}}><span>${n?n+' ite'+(n>1?'ns':'m')+' escolhido'+(n>1?'s':''):'Nenhum item escolhido'}</span><span className="num">${n?money(PERS_TAXA):'R$ 0,00'}</span></div>
    <div className="row"><button type="button" className="btn" onClick=${()=>setSel({frigobar:[],canais:[],cama:[],obs:''})}>Limpar</button><button type="button" className="btn btn-gold grow" onClick=${()=>onSalvar(n?sel:null)}>${n?'Salvar personalização':'Seguir sem personalizar'}</button></div><//>`)}

/* botão do card "Quartos e suítes" */
function PersBotao({ty}){const [open,setOpen]=useState(false);const p=persPendente(ty.id);
  return html`<button className=${'btn btn-sm'+(p?' btn-gold':'')} onClick=${()=>setOpen(true)} title="Personalizar o quarto (opcional)"><${Icon} n="sparkle" s=${15}/>${p?'Personalizado':'Personalizar'}</button>
    ${open?html`<${PersonalizarQuarto} ty=${ty} inicial=${p} onClose=${()=>setOpen(false)} onSalvar=${v=>{ls.set('tatuyu_pers',v?JSON.stringify(Object.assign({typeId:ty.id},v)):null);setOpen(false);toast(v?'Personalização salva. Ela entra quando você reservar o '+ty.name+'.':'Sem personalização.')}}/>`:null}`}

/* campo opcional no pagamento da reserva */
function PersCampo({ty,pers,setPers}){const [open,setOpen]=useState(false);const n=persCount(pers);
  return html`<div className="card stack tight"><div className="row between nowrap"><span className="b row nowrap" style=${{gap:8}}><${Icon} n="sparkle" s=${18}/>Personalizar quarto</span><span className="pill s-blk">Opcional</span></div>
    ${n?html`<span className="small" style=${{color:'var(--s-ok)'}}>✓ ${n} ite${n>1?'ns':'m'} · taxa fixa de ${money(PERS_TAXA)}</span><ul className="tiny muted pac-lista">${persLista(pers).map(x=>html`<li key=${x}>${x}</li>`)}</ul>`:html`<span className="small muted">Frigobar do seu jeito, canais de TV e roupa de cama (inclusive infantil). Taxa fixa de ${money(PERS_TAXA)} para até ${PERS_MAX} itens.</span>`}
    <div className="row"><button type="button" className="btn btn-sm" onClick=${()=>setOpen(true)}>${n?'Editar itens':'Escolher itens'}</button>${n?html`<button type="button" className="link small" onClick=${()=>{setPers(null);ls.set('tatuyu_pers',null)}}>Remover</button>`:null}</div>
    ${open?html`<${PersonalizarQuarto} ty=${ty} inicial=${pers} onClose=${()=>setOpen(false)} onSalvar=${v=>{setPers(v?Object.assign({typeId:ty.id},v):null);setOpen(false)}}/>`:null}</div>`}

/* =================== PACOTES E PROMOÇÕES: ESCOLHER O QUARTO =================== */
const quartoAcessivel=ty=>ty.id==='t_acessivel'||(ty.tags||[]).includes('Acessível')||(ty.amenities||[]).some(a=>/adaptado|acess/i.test(a));
function promoRegraOk(p,f,noites){const a=+f.adults||0,k=+f.kids||0;
  if(p.regra==='familia')return a>=2&&k>=1?null:'Precisa de 2 adultos ou mais com pelo menos 1 criança.';
  if(p.regra==='casal')return a===2&&k===0?null:'Vale para 2 adultos, sem crianças.';
  if(p.regra==='crianca')return k<1?'Inclua pelo menos 1 criança de até 12 anos.':!f.docKid?'Envie o documento da criança para comprovar a idade.':null;
  if(p.regra==='aniversario'){if(!f.niver)return 'Informe a data do seu aniversário.';const [,mm,dd]=f.niver.split('-');const ok=diasEntre(f.from,addDays(f.from,Math.max(0,noites))).some(x=>x.slice(5)===mm+'-'+dd);if(!ok)return 'O aniversário precisa cair durante a estadia.';if(!f.docNiver)return 'Envie um documento com foto e data de nascimento.';return null}
  if(p.regra==='fds'){for(let x=f.from;x<addDays(f.from,noites);x=addDays(x,1)){const w=new Date(x+'T12:00:00').getDay();if(w===5||w===6)return null}return 'A estadia precisa ter noite de sexta ou sábado.'}
  return null}

function OfertaReservar({pacote,promo,onClose}){const {d,me,settings,go}=useApp();const t=todayISO();const p=pacote||promo;const viagem=pacote&&pacote.tipo==='viagem';
  const origens=viagem?Object.keys(pacote.origens||{}):[];const noitesFix=pacote?(pacote.noites||pacote.minNoites||2):0;
  const [cart,setCart]=useState(()=>cartaoIni());
  const [f,setF]=useState({from:addDays(t,viagem?15:7),noites:noitesFix||2,adults:promo&&promo.regra==='familia'?2:2,kids:promo&&(promo.regra==='familia'||promo.regra==='crianca')?1:0,origem:origens[0]||'',acess:false,typeId:'',pag:'pix',niver:'',docKid:null,docNiver:null});
  const set=(k,v)=>setF(Object.assign({},f,{[k]:v}));const noites=pacote?noitesFix:Math.max(1,+f.noites||1);const to=addDays(f.from,noites);const pax=(+f.adults||1)+(+f.kids||0);
  const tipos=(d.roomTypes||[]).slice().sort((a,b)=>(a.order||0)-(b.order||0)).filter(ty=>(ty.capacity||2)>=pax&&(!f.acess||quartoAcessivel(ty))).map(ty=>Object.assign({},ty,{free:freeRooms(d,ty.id,f.from,to).length,q:quote(ty,f.from,to,settings)})).sort((a,b)=>(b.free>0)-(a.free>0));
  const ty=tipos.find(x=>x.id===f.typeId&&x.free)||null;
  const precoPacote=pacote?r2((viagem?(pacote.origens[f.origem]||0):(pacote.porPessoa||0))*pax):0;
  const motivo=promo?promoRegraOk(promo,Object.assign({},f,{from:f.from}),noites):null;
  const off=promo&&ty?r2(ty.q.total*promo.pct/100):0;const pixOff=promo&&ty&&f.pag==='pix'?r2(ty.q.total*(settings.pixDiscount||0)/100):0;const total=pacote?precoPacote:(ty?r2(Math.max(0,ty.q.total-off-pixOff)):0);
  const [busy,setBusy]=useState(false);const isGuest=!!(me&&me.role==='hospede');
  async function reservar(){if(f.from<=t)return toast('Escolha uma data de chegada a partir de amanhã.');if(!ty)return toast('Escolha um dos quartos disponíveis.');if(motivo)return toast(motivo);
    if(!isGuest){ls.set('tatuyu_oferta',JSON.stringify({tipo:pacote?'pacote':'promo',id:p.id}));onClose();go('hospede');return toast('Entre ou crie sua conta de hóspede para concluir. A oferta fica guardada.')}
    if(isGuest&&f.pag==='cartao'&&!cart.ok)return toast(cartaoFalta(cart));
    setBusy(true);try{
      const pr=promo?{id:promo.id,nome:promo.nome,pct:promo.pct,brinde:promo.brinde||null,off,comprovante:promo.regra==='crianca'?f.docKid:promo.regra==='aniversario'?Object.assign({aniversario:f.niver},f.docNiver):null}:null;
      const pk=pacote?{id:pacote.id,nome:pacote.nome,tipo:pacote.tipo,origem:viagem?f.origem:null,pessoas:pax,porPessoa:r2(precoPacote/pax),valor:precoPacote}:null;
      const res=await createReservation({d,settings,guest:me,type:ty,from:f.from,to,adults:+f.adults||1,kids:+f.kids||0,method:f.pag,pointBlocks:0,actor:me,source:pacote?'pacote':'promocao',promo:pr,pacote:pk,cartao:cartaoLimpo(cart)});if(f.pag==='cartao')cartaoGuardar(me,cart);
      if(viagem){await Store.update('reservations',res.id,{flight:{cia:'Voo do pacote',num:'a confirmar',origem:f.origem,chegada:f.from+'T12:00',partida:to+'T15:00'}});
        const tr=(d.tours||[]).find(x=>x.cat==='transfer');if(tr)await Store.add('tourBookings',{tourId:tr.id,tourName:tr.name+' (incluso no pacote)',reservationId:res.id,guestName:me.name,room:res.roomNumber,date:f.from,time:'conforme o voo',people:pax,total:0,status:'confirmado',flight:'Voo do pacote · saindo de '+f.origem,at:Date.now(),by:'Pacote'})}
      if(pacote&&pacote.roteiro)for(let i=0;i<pacote.roteiro.length;i++)await Store.add('tourBookings',{tourId:'pac_'+pacote.id,tourName:'Dia '+(i+1)+': '+pacote.roteiro[i]+' · '+pacote.nome,reservationId:res.id,guestName:me.name,room:res.roomNumber,date:addDays(f.from,Math.min(i+1,Math.max(0,noites-1))),time:'08:30',people:pax,total:0,status:'confirmado',at:Date.now(),by:'Pacote'});
      audit(me,(pacote?'Reservou o pacote ':'Usou a promoção ')+p.nome+' · '+ty.name+' ('+money(total)+')');toast((pacote?'Pacote reservado':'Reserva com promoção confirmada')+'! Reserva '+res.code+'.');onClose();ls.set('mare_gtab','stay');go('hospede')}
    catch(e){toast(e.message||'Não foi possível reservar.');setBusy(false)}}
  return xPortal(html`<${Modal} title=${p.nome} wide=${true} onClose=${onClose}>
    ${pacote?html`<ul className="small pac-lista">${(viagem?pacote.inclui:pacote.roteiro.map((r,i)=>'Dia '+(i+1)+': '+r)).map(x=>html`<li key=${x}>${x}</li>`)}</ul>`
      :html`<div className="card row nowrap" style=${{gap:12}}><span className="b" style=${{fontSize:22,color:'var(--gold-text)',whiteSpace:'nowrap'}}>${promo.pct}% OFF</span><div className="stack tight" style=${{gap:2}}><span className="small">${promo.desc}</span>${promo.brinde?html`<span className="tiny" style=${{color:'var(--s-ok)'}}>🎁 ${promo.brinde}</span>`:null}</div></div>`}
    <div className="fin-campos">
      ${viagem?html`<${Field} label="Saindo de" id="or-o"><select id="or-o" value=${f.origem} onChange=${e=>set('origem',e.target.value)}>${origens.map(o=>html`<option key=${o} value=${o}>${o} · ${money(pacote.origens[o])}/pessoa</option>`)}</select><//>`:null}
      <${Field} label="Chegada" id="or-f"><input id="or-f" type="date" min=${addDays(t,1)} value=${f.from} onChange=${e=>set('from',e.target.value)}/><//>
      ${pacote?html`<${Field} label="Saída" id="or-t"><input id="or-t" type="date" value=${to} disabled/><//>`:html`<${Field} label="Noites" id="or-n"><${NumPick} id="or-n" value=${f.noites} min=${1} max=${30} opts=${[1,2,3,4,5,6,7,10,14,21,30]} onChange=${v=>set('noites',v)}/><span className="tiny muted">Saída ${fdate(addDays(f.from,f.noites))}</span><//>`}
      <${Field} label="Adultos" id="or-a"><${NumPick} id="or-a" value=${f.adults} min=${1} max=${6} onChange=${v=>set('adults',v)}/><//>
      <${Field} label="Crianças até 12 anos" id="or-k"><${NumPick} id="or-k" value=${f.kids} min=${0} max=${4} onChange=${v=>set('kids',v)}/><//></div>
    ${promo&&promo.regra==='aniversario'?html`<div className="fin-campos"><${Field} label="Data do seu aniversário" id="or-nv"><input id="or-nv" type="date" value=${f.niver} onChange=${e=>set('niver',e.target.value)}/><//></div><${DocFicticio} id="or-dn" label="Documento com foto e data de nascimento" value=${f.docNiver} onChange=${v=>set('docNiver',v)}/>`:null}
    ${promo&&promo.regra==='crianca'&&f.kids>0?html`<${DocFicticio} id="or-dk" label="Documento da criança (certidão ou RG) para comprovar a idade" value=${f.docKid} onChange=${v=>set('docKid',v)}/>`:null}
    <div className="row between"><h3>Quartos disponíveis para ${pax} pessoa${pax>1?'s':''}</h3><label className="check small"><input type="checkbox" checked=${f.acess} onChange=${e=>set('acess',e.target.checked)}/>♿ Só quartos acessíveis</label></div>
    <span className="tiny muted">${fdate(f.from)} a ${fdate(to)} · ${noites} noite${noites>1?'s':''}${pacote?' · o quarto já está incluso: você paga só o valor do pacote por pessoa':''}</span>
    ${tipos.length?html`<div className="oferta-quartos">${tipos.map(x=>html`<button type="button" key=${x.id} className=${'oferta-q'+(f.typeId===x.id?' on':'')} disabled=${!x.free} onClick=${()=>set('typeId',x.id)}>
        <div className="oferta-q-img">${roomImg(x,0)?html`<img src=${roomImg(x,0)} alt="" style=${COVER}/>`:null}${quartoAcessivel(x)?html`<span className="pill s-gold" style=${{position:'absolute',left:8,top:8}}>♿ Acessível</span>`:null}</div>
        <div className="stack tight" style=${{padding:'10px 12px',gap:2,textAlign:'left'}}><span className="small b" style=${{color:'var(--heading)'}}>${x.name}</span><span className="tiny muted">Até ${x.capacity} pessoas · ${x.bed}</span>
          <span className="tiny b" style=${{color:x.free?'var(--s-ok)':'var(--s-sujo)'}}>${x.free?x.free+' livre'+(x.free>1?'s':''):'Esgotado nessas datas'}</span><${EstoqueSelo} d=${d} id=${x.id} from=${f.from} to=${to}/>
          ${pacote?html`<span className="tiny muted">Incluso no pacote</span>`:x.free?html`<span className="tiny"><s className="muted">${money(x.q.total)}</s> <b>${money(r2(x.q.total*(1-promo.pct/100)))}</b></span>`:null}</div></button>`)}</div>`
      :html`<div className="card empty small">Nenhum quarto ${f.acess?'acessível ':''}comporta ${pax} pessoas. Tente menos pessoas${f.acess?' ou tire o filtro de acessível':''}.</div>`}
    ${motivo?html`<div className="note small"><${Icon} n="shield" s=${16}/><span>${motivo}</span></div>`:null}
    <h3>Pagamento</h3>${[['pix','Pix'],['cartao','Cartão de crédito ou débito'],...(promo?[['hotel','Pagar na chegada']]:[])].map(([k,l])=>html`<label key=${k} className=${'pay-opt'+(f.pag===k?' on':'')}><input type="radio" name="orp" checked=${f.pag===k} onChange=${()=>set('pag',k)}/><span className="b grow">${l}</span></label>`)}
    ${f.pag==='cartao'?html`<${CartaoOpcoes} total=${total} v=${cart} onChange=${setCart}/>`:null}
    <div className="card">${pacote?html`<div className="line-item"><span>${money(r2(precoPacote/pax))} × ${pax} pessoa${pax>1?'s':''}</span><span className="num">${money(precoPacote)}</span></div><div className="line-item tiny muted"><span>Quarto ${ty?ty.name:'(escolha acima)'}</span><span>incluso</span></div>`
      :ty?html`<div className="line-item"><span>${ty.name} · ${noites} noite${noites>1?'s':''}</span><span className="num">${money(ty.q.total)}</span></div><div className="line-item" style=${{color:'var(--s-ok)'}}><span>Promoção ${promo.nome} (${promo.pct}%)</span><span className="num">− ${money(off)}</span></div>${pixOff>0?html`<div className="line-item" style=${{color:'var(--s-ok)'}}><span>Desconto Pix (${settings.pixDiscount}%)</span><span className="num">− ${money(pixOff)}</span></div>`:null}`:html`<span className="small muted">Escolha um quarto para ver o total.</span>`}
      <div className="divider"></div><div className="line-item b" style=${{fontSize:16,color:'var(--heading)'}}><span>Total</span><span className="num">${money(total)}</span></div></div>
    <div className="note small"><${Icon} n="shield" s=${16}/><span>${avisoPag('Pagamento simulado nesta versão: nada é cobrado.')}${viagem?' O voo é confirmado pela agência parceira em até 24 h.':''}</span></div>
    <button className="btn btn-gold btn-lg" disabled=${busy||!ty||!!motivo} onClick=${reservar}>${busy?'Reservando…':!isGuest?'Entrar e reservar':pacote?'Reservar pacote · '+money(total):'Reservar com '+promo.pct+'% OFF'}</button><//>`)}

/* abre a oferta guardada antes do login */
function useOfertaPendente(d,me,abrir){useEffect(()=>{if(!me||me.role!=='hospede')return;let v=null;try{v=JSON.parse(ls.get('tatuyu_oferta')||'null')}catch(e){}if(!v)return;ls.set('tatuyu_oferta',null);
  const x=v.tipo==='pacote'?(d.pacotes||[]).find(p=>p.id===v.id):(d.promocoes||[]).find(p=>p.id===v.id);if(x)abrir(v.tipo==='pacote'?{pacote:x}:{promo:x})},[me&&me.id])}

/* =================== ÁREA DE LAZER: DETALHES =================== */
const PISCINAS=[
  {nome:'Piscina adulto · borda infinita',img:'pisc-adulto',publico:'Adultos',formato:'Retangular com borda infinita',prof:'1,40 m',tam:'25 × 10 m',temp:'Natural (28–30 °C)'},
  {nome:'Piscina semiolímpica',img:'pisc-semi',publico:'Adultos e adolescentes',formato:'Retangular',prof:'1,20 m a 1,80 m',tam:'25 × 12 m',temp:'Natural'},
  {nome:'Hidromassagem',img:'pisc-hidro',publico:'Adultos',formato:'Redonda com jatos',prof:'0,90 m',tam:'Ø 3,5 m',temp:'Aquecida (34 °C)'},
  {nome:'Piscina infantil',img:'pisc-infantil',publico:'Crianças até 6 anos',formato:'Formato livre (orgânico), com rampa de entrada',prof:'0,30 m a 0,50 m',tam:'8 × 6 m',temp:'Aquecida (30 °C)'},
  {nome:'Piscina kids com toboágua',img:'pisc-kids',publico:'Crianças de 6 a 12 anos',formato:'Oval, com toboágua e baldão',prof:'0,60 m a 0,80 m',tam:'12 × 8 m',temp:'Aquecida (30 °C)'}];
const SPA_SERV=[['Massagem relaxante com óleos amazônicos','60 min',220],['Pedras quentes','75 min',260],['Drenagem linfática','50 min',190],['Limpeza de pele com argila amazônica','60 min',180],['Massagem para casal','60 min',420],['Sauna seca e a vapor','45 min',60]];
const RESTAURANTES=[
  {id:'cafe',nome:'Café Tatuyu',img:'lazer-cafe',servicos:[['Café da manhã','6h às 10h30'],['Café da tarde','15h30 às 18h']],desc:'Café da manhã incluso na diária e café da tarde com bolos, tapioca e sucos regionais.'},
  {id:'rio',nome:'Restaurante Rio Negro',img:'exp-restaurante',servicos:[['Almoço','12h às 15h'],['Jantar','19h às 23h']],desc:'Culinária amazônica com peixes da região, à la carte e buffet no almoço, com vista para o rio.'}];
/* cardápio do dia: cada seção sorteia alguns itens de uma lista grande, diferente a cada dia */
const CARD_DIA={
  cafe:{'Café da manhã':[
    ['Frutas',4,['Mamão papaia','Melancia','Abacaxi','Manga','Banana-prata','Cupuaçu em pedaços','Melão','Goiaba','Pitaya','Maracujá','Uva','Kiwi','Laranja','Tangerina','Açaí na tigela','Salada de frutas']],
    ['Pães',4,['Pão de queijo','Pão francês','Pão de tapioca','Pão integral','Croissant','Pão de milho','Broa de fubá','Pão sírio','Pão de batata','Bisnaguinha','Pão australiano','Torradas']],
    ['Bolos',3,['Bolo de macaxeira','Bolo de milho','Bolo de cenoura com chocolate','Bolo de fubá com goiabada','Bolo de laranja','Bolo de cupuaçu','Bolo de banana','Bolo de tapioca','Bolo de coco','Pé de moleque','Bolo de castanha-do-pará','Bolo formigueiro']],
    ['Pratos quentes',4,['Ovos mexidos','Omelete na hora','Tapioca de tucumã com queijo coalho','Cuscuz de milho','Banana frita','Pão de queijo recheado','Ovo frito','Panqueca americana','Crepioca','Bacon crocante','Salsicha','Macaxeira cozida','Mingau de banana','Mingau de tapioca','Tapioca de frango','Waffle']],
    ['Frios e laticínios',3,['Queijo coalho','Queijo minas','Presunto','Peito de peru','Iogurte natural','Coalhada','Requeijão','Queijo prato','Muçarela de búfala','Granola']],
    ['Sucos e bebidas',4,['Suco de taperebá','Suco de cupuaçu','Suco de laranja','Suco de acerola','Suco de maracujá','Suco de abacaxi com hortelã','Suco de graviola','Suco de caju','Suco de melancia','Café coado','Café com leite','Chocolate quente','Chá de capim-santo','Água de coco']]],
   'Café da tarde':[
    ['Doces',4,['Bolo de chocolate com cupuaçu','Pudim de leite','Torta de banana','Brigadeiro de colher','Mousse de maracujá','Bolo de rolo','Cocada','Quindim','Torta de limão','Brownie','Cuca de banana','Doce de leite com queijo','Romeu e julieta','Bolo de rolo de goiaba']],
    ['Salgados',4,['Pão de queijo','Mini sanduíche natural','Coxinha de frango','X-caboquinho mini','Empada de palmito','Esfiha de carne','Quiche de alho-poró','Pastel assado','Bolinho de macaxeira','Enroladinho de salsicha','Croquete de pirarucu','Tapioca de queijo','Kibe','Torta de frango']],
    ['Bebidas',4,['Café coado','Cappuccino','Chá de capim-santo','Chá gelado de hibisco','Chá mate','Suco de cupuaçu','Suco de taperebá','Suco de acerola','Limonada suíça','Chocolate quente','Água de coco','Suco de goiaba']]]},
  rio:{'Almoço':[
    ['Saladas e entradas',4,['Salada de folhas com castanha-do-pará','Caldo de tucupi com jambu','Salada de palmito de pupunha','Vinagrete de feijão-de-corda','Salada caprese','Ceviche de tucunaré','Salada de grão-de-bico','Tabule','Salada de batata com ervas','Bolinho de bacalhau','Carpaccio de pirarucu','Salada de feijão-manteiguinha','Caldo de feijão','Salada tropical com manga']],
    ['Pratos principais',4,['Tambaqui assado com baião de dois','Pirarucu de casaca com banana frita','Frango ao molho de tucupi','Moqueca de peixe com pirão','Caldeirada de tucunaré','Picanha na brasa','Costela de tambaqui','Galinhada','Feijoada completa','Filé de matrinxã grelhado','Carne de sol com macaxeira','Estrogonofe de frango','Escondidinho de carne seca','Pato no tucupi','Arroz de pato','Bife à parmegiana','Lombo assado com farofa','Peixe ao molho de castanha']],
    ['Vegetariano',2,['Risoto de cogumelos e castanha','Moqueca de banana-da-terra','Lasanha de berinjela','Escondidinho de jaca','Curry de legumes','Quibe de abóbora','Estrogonofe de palmito','Torta de legumes','Nhoque de macaxeira ao sugo','Arroz de jambu com cogumelos']],
    ['Acompanhamentos',4,['Arroz branco','Arroz integral','Feijão carioca','Feijão-preto','Farofa de banana','Farofa de ovo','Baião de dois','Purê de macaxeira','Batata rústica','Legumes no vapor','Pirão de peixe','Vinagrete','Farinha do Uarini','Macaxeira frita','Couve refogada']],
    ['Sobremesas',3,['Mousse de cupuaçu','Pudim de leite','Sorvete de açaí','Creme de bacuri','Doce de buriti','Torta de castanha-do-pará','Pavê de chocolate','Sorvete de tapioca','Cocada de forno','Bolo de rolo','Salada de frutas','Romeu e julieta','Arroz-doce','Manjar de coco']]],
   'Jantar':[
    ['Entradas',3,['Bolinho de pirarucu','Tacacá em cuia','Ceviche de tucunaré','Caldo de piranha','Bruschetta de tomate e manjericão','Pastel de tambaqui','Croquete de carne seca','Dadinho de tapioca','Camarão empanado','Salada morna de cogumelos','Sopa de abóbora com gengibre','Casquinha de caranguejo']],
    ['Pratos principais',4,['Filé de tucunaré na manteiga de ervas','Costela de tambaqui na brasa','Filé ao molho madeira','Pirarucu com crosta de castanha','Risoto de camarão com jambu','Medalhão ao molho de jabuticaba','Salmão grelhado com legumes','Polvo na brasa','Peito de pato com purê de banana','Massa ao pesto de jambu','Picanha com arroz biro-biro','Matrinxã assado com ervas','Frango recheado com farofa','Bacalhau à Gomes de Sá','Camarão na moranga','Tambaqui recheado com farofa']],
    ['Vegetariano',2,['Risoto de aspargos','Ravioli de abóbora com sálvia','Moqueca de palmito','Berinjela à parmegiana','Penne ao molho de tomate fresco','Hambúrguer de grão-de-bico','Curry de grão-de-bico','Panqueca de espinafre']],
    ['Sobremesas',3,['Petit gâteau com sorvete de cupuaçu','Creme de açaí com granola','Cheesecake de taperebá','Pudim de tapioca','Tiramisù','Crème brûlée de cupuaçu','Torta de chocolate amargo','Sorvete de castanha-do-pará','Mousse de chocolate com cupuaçu','Pavlova de frutas vermelhas','Banana flambada com sorvete','Brownie com calda quente']]]}};
const BARES=[
  {id:'piscina',nome:'Bar da Piscina',img:'lazer-bar-piscina',horario:'11h às 19h30',reserva:false,desc:'Bar molhado dentro da piscina: drinks com frutas da região, sucos, água de coco e petiscos. Não precisa reservar.'},
  {id:'lounge',nome:'Bar Lounge Tatuyu',img:'lazer-bar-lounge',horario:'13h às 20h',reserva:true,idade:18,desc:'Bar coberto no térreo, com vista para o rio, coquetéis autorais e música ambiente. Só para maiores de 18 anos. Precisa reservar a mesa.'}];
/* cardápio do Bar Lounge (só maiores de 18) */
const LOUNGE_MENU=[
  ['Coquetéis autorais',[['Caipirinha de cupuaçu',38],['Tatuyu Sour (cachaça, taperebá e limão)',42],['Gin tônica de jambu',44],['Negroni amazônico',46],['Mojito de açaí',40],['Spritz de maracujá',39]]],
  ['Clássicos',[['Caipirinha de limão',32],['Moscow Mule',38],['Aperol Spritz',39],['Margarita',40],['Dry Martini',44],['Old Fashioned',46]]],
  ['Cervejas e vinhos',[['Chope artesanal (400 ml)',22],['Cerveja long neck',16],['Cerveja amazônica de açaí',24],['Taça de vinho tinto',34],['Taça de vinho branco',34],['Taça de espumante',36]]],
  ['Sem álcool',[['Suco de cupuaçu, açaí ou taperebá',16],['Soda italiana',18],['Mocktail de frutas vermelhas',24],['Água de coco',12],['Refrigerante',9],['Água mineral',7]]],
  ['Petiscos',[['Bolinho de pirarucu (6 un.)',42],['Dadinho de tapioca com geleia de pimenta',34],['Isca de tambaqui com molho tártaro',48],['Batata frita com queijo',32],['Tábua de frios e queijos',68],['Pastel de carne seca (6 un.)',36],['Camarão empanado',58],['Castanha-do-pará torrada',24]]]];
const ACAD_HORAS=Array.from({length:24},(_,h)=>xHora(h));
const PERSONAL_SERV=[['Musculação','60 min',90],['Treino funcional','60 min',90],['Corrida e esteira','60 min',90],['Alongamento e mobilidade','45 min',70]];
const PERSONAL_HORAS=Array.from({length:16},(_,i)=>xHora(6+i));
const SPA_HORAS=Array.from({length:12},(_,i)=>xHora(9+i));
const LOUNGE_HORAS=['13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30'];

/* sorteio com semente na data: o mesmo dia mostra sempre o mesmo cardápio, e cada dia é diferente */
function cardRand(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function cardDoDia(rid,serv,data){const dia=Math.floor(new Date((data||todayISO())+'T12:00:00').getTime()/864e5);
  return (CARD_DIA[rid][serv]||[]).map(([sec,n,pool],k)=>{const r=cardRand(dia*7919+k*104729+(rid==='rio'?31:7)+serv.length*13);for(let w=0;w<5;w++)r();const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return [sec,a.slice(0,n)]})}

function EntrarParaAgendar({txt}){const {go}=useApp();return html`<div className="note small"><${Icon} n="user" s=${16}/><span className="grow">${txt||'Entre na sua conta de hóspede para agendar.'}</span><button type="button" className="btn btn-sm" onClick=${()=>{go('hospede');window.scrollTo(0,0)}}>Entrar</button></div>`}

/* agendamento genérico: spa, academia e bar lounge */
function LazerAgendar({tipo,titulo,servicos,horas,cap,pessoasMax,unidade,nota}){const {d,me}=useApp();const t=todayISO();const est=minhaEstadia(d,me);
  const ini=est?(est.checkin>t?est.checkin:t):t;const fim=est?est.checkout:addDays(t,30);
  const [f,setF]=useState({serv:servicos?servicos[0][0]:'',data:ini,hora:'',pessoas:1,obs:''});const set=(k,v)=>setF(Object.assign({},f,{[k]:v}));const [busy,setBusy]=useState(false);
  if(!me||me.role!=='hospede')return html`<${EntrarParaAgendar}/>`;
  if(!est)return html`<div className="note small"><${Icon} n="cal" s=${16}/><span>Para agendar, você precisa ter uma reserva no hotel. Os horários ficam liberados para as datas da sua estadia.</span></div>`;
  const agora=new Date();const hAtual=String(agora.getHours()).padStart(2,'0')+':'+String(agora.getMinutes()).padStart(2,'0');
  const ocup=h=>(d.agendamentos||[]).filter(a=>a.tipo===tipo&&a.data===f.data&&a.hora===h&&a.status!=='cancelado').reduce((s,a)=>s+(+a.pessoas||1),0);
  const serv=servicos?servicos.find(s=>s[0]===f.serv):null;const preco=serv?r2(serv[2]*(/casal/i.test(serv[0])?1:Math.max(1,+f.pessoas||1))):0;
  async function ok(){if(!f.hora)return toast('Escolha um horário.');if(ocup(f.hora)+(+f.pessoas||1)>cap)return toast('Esse horário lotou. Escolha outro.');setBusy(true);
    const desc=titulo+(serv?' · '+serv[0]:'')+' · '+fdate(f.data)+' às '+f.hora+' · '+f.pessoas+' '+(unidade||'pessoa')+(f.pessoas>1?'s':'');
    try{await Store.add('agendamentos',{tipo,servico:serv?serv[0]:titulo,preco,data:f.data,hora:f.hora,pessoas:+f.pessoas||1,obs:f.obs.trim(),guestId:me.id,guestName:me.name,reservationId:est.id,room:est.roomNumber,status:'confirmado',at:Date.now()});
      if(preco>0)await Store.add('charges',{reservationId:est.id,amount:preco,desc,category:'lazer',at:Date.now()});
      await Store.add('concierge',{kind:'lazer',desc:desc+(f.obs.trim()?' · '+f.obs.trim():''),room:est.roomNumber,status:'aberto',by:'Hóspede · '+me.name,at:Date.now()});
      audit(me,'Agendou '+desc);toast('Agendado! '+fdate(f.data)+' às '+f.hora+(preco?' · '+money(preco)+' na conta do quarto':''));setF(Object.assign({},f,{hora:'',obs:''}))}catch(e){toast('Não foi possível agendar. Tente de novo.')}setBusy(false)}
  return html`<div className="card stack"><h3>Agendar ${titulo.toLowerCase()}</h3>
    ${servicos?html`<${Field} label="Serviço" id=${'ag-s-'+tipo}><select id=${'ag-s-'+tipo} value=${f.serv} onChange=${e=>set('serv',e.target.value)}>${servicos.map(([n,dur,p])=>html`<option key=${n} value=${n}>${n} · ${dur} · ${money(p)}</option>`)}</select><//>`:null}
    <div className="fin-campos"><${Field} label="Dia" id=${'ag-d-'+tipo}><input id=${'ag-d-'+tipo} type="date" min=${ini} max=${fim} value=${f.data} onChange=${e=>setF(Object.assign({},f,{data:e.target.value,hora:''}))}/><//>
      <${Field} label=${unidade==='mesa'?'Pessoas na mesa':'Pessoas'} id=${'ag-p-'+tipo}><${NumPick} id=${'ag-p-'+tipo} value=${f.pessoas} min=${1} max=${pessoasMax||2} onChange=${v=>set('pessoas',v)}/><//></div>
    <span className="small b">Horário</span><div className="slots">${horas.map(h=>{const passou=f.data===t&&h<=hAtual;const vagas=cap-ocup(h);const off=passou||vagas<(+f.pessoas||1);return html`<button type="button" key=${h} className=${'slot'+(f.hora===h?' on':'')} disabled=${off} onClick=${()=>set('hora',h)} title=${passou?'Horário já passou':vagas<=0?'Lotado':vagas+' vaga(s)'}>${h}${!passou&&vagas<=2&&vagas>0?html`<i>${vagas} vaga${vagas>1?'s':''}</i>`:null}</button>`})}</div>
    <${Field} label="Observação (opcional)" id=${'ag-o-'+tipo}><input id=${'ag-o-'+tipo} maxLength="120" value=${f.obs} onChange=${e=>set('obs',e.target.value)}/><//>
    ${preco>0?html`<div className="line-item b"><span>Valor (vai para a conta do quarto)</span><span className="num">${money(preco)}</span></div>`:html`<span className="tiny muted">${nota||'Sem custo para hóspedes.'}</span>`}
    <button type="button" className="btn btn-gold" disabled=${busy||!f.hora} onClick=${ok}>${busy?'Agendando…':'Confirmar agendamento'}</button>
    <${MeusAgendamentos} tipo=${tipo}/></div>`}

function MeusAgendamentos({tipo}){const {d,me}=useApp();if(!me)return null;const t=todayISO();const list=(d.agendamentos||[]).filter(a=>a.guestId===me.id&&a.tipo===tipo&&a.status!=='cancelado'&&(a.data||(a.dias||[])[0]||t)>=t).sort((a,b)=>((a.data||'')+(a.hora||''))<((b.data||'')+(b.hora||''))?-1:1);if(!list.length)return null;
  async function cancelar(a){await Store.update('agendamentos',a.id,{status:'cancelado',canceladoEm:Date.now()});if(a.preco>0&&a.reservationId)await Store.add('charges',{reservationId:a.reservationId,amount:-a.preco,desc:'Estorno · '+a.servico+' (cancelado)',category:'lazer',at:Date.now()});audit(me,'Cancelou '+a.servico+(a.data?' de '+fdate(a.data):''));toast('Cancelado.')}
  return html`<div className="stack tight"><span className="small b">Seus agendamentos</span>${list.map(a=>html`<div key=${a.id} className="row nowrap card" style=${{padding:'8px 12px',gap:10}}><${Icon} n="cal" s=${16}/><div className="grow"><div className="small b">${tipo==='kids'?a.crianca+' · '+a.idade+' anos':a.servico}</div><div className="tiny muted">${tipo==='kids'?a.dias.map(fdate).join(', ')+' · '+a.tempo:fdate(a.data)+' às '+a.hora+' · '+a.pessoas+(a.pessoas>1?' pessoas':' pessoa')}</div></div><button type="button" className="btn btn-sm" onClick=${()=>cancelar(a)}>Cancelar</button></div>`)}</div>`}

/* área kids: cadastro da criança */
const KIDS_TEMPO=['1 hora por dia','2 horas por dia','3 horas por dia','Manhã (9h às 12h)','Tarde (14h às 18h)','Dia todo (9h às 18h)'];
function KidsCadastro(){const {d,me}=useApp();const t=todayISO();const est=minhaEstadia(d,me);
  const [f,setF]=useState({nome:'',idade:'6',resp:me?me.name:'',tel:me&&me.phone?me.phone:'',tempo:KIDS_TEMPO[1],dias:[],alergia:'',doc:null});const set=(k,v)=>setF(Object.assign({},f,{[k]:v}));const [busy,setBusy]=useState(false);
  if(!me||me.role!=='hospede')return html`<${EntrarParaAgendar} txt="Entre na sua conta de hóspede para cadastrar a criança."/>`;
  if(!est)return html`<div className="note small"><${Icon} n="cal" s=${16}/><span>O cadastro na área kids fica liberado para quem tem reserva. Os dias são os da sua estadia.</span></div>`;
  const dias=diasEntre(est.checkin>t?est.checkin:t,est.checkout);
  async function ok(){if(f.nome.trim().length<2)return toast('Escreva o nome da criança.');if(!f.resp.trim())return toast('Escreva o nome do responsável.');if(!telValido(f.tel))return toast('Celular do responsável inválido. Use DDD + 9 dígitos.');if(!f.dias.length)return toast('Marque pelo menos um dia.');if(!f.doc)return toast('Envie o documento da criança.');
    setBusy(true);try{const ds=f.dias.slice().sort();await Store.add('agendamentos',{tipo:'kids',servico:'Área kids',crianca:f.nome.trim(),idade:+f.idade,responsavel:f.resp.trim(),telefone:f.tel,tempo:f.tempo,dias:ds,alergia:f.alergia.trim(),documento:f.doc,guestId:me.id,guestName:me.name,reservationId:est.id,room:est.roomNumber,status:'confirmado',at:Date.now()});
      await Store.add('concierge',{kind:'recreacao',desc:'Área kids: '+f.nome.trim()+' ('+f.idade+' anos) · '+f.tempo+' · dias '+ds.map(fdate).join(', ')+' · responsável '+f.resp.trim()+' '+f.tel+(f.alergia.trim()?' · atenção: '+f.alergia.trim():''),room:est.roomNumber,status:'aberto',by:'Hóspede · '+me.name,at:Date.now()});
      audit(me,'Cadastrou '+f.nome.trim()+' na área kids');toast(f.nome.trim()+' está cadastrado(a) na área kids!');setF(Object.assign({},f,{nome:'',dias:[],alergia:'',doc:null}))}catch(e){toast('Não foi possível cadastrar. Tente de novo.')}setBusy(false)}
  return html`<div className="card stack"><h3>Cadastrar criança</h3>
    <div className="fin-campos"><${Field} label="Nome da criança" id="kc-n"><input id="kc-n" value=${f.nome} onChange=${e=>set('nome',e.target.value)}/><//>
      <${Field} label="Idade" id="kc-i"><${NumPick} id="kc-i" value=${+f.idade||3} min=${3} max=${12} onChange=${v=>set('idade',String(v))}/><//>
      <${Field} label="Nome do responsável" id="kc-r"><input id="kc-r" autoComplete="name" value=${f.resp} onChange=${e=>set('resp',e.target.value)}/><//>
      <${Field} label="Celular do responsável" id="kc-t"><input id="kc-t" inputMode="tel" autoComplete="tel" placeholder="(92) 91234-5678" value=${f.tel} onChange=${e=>set('tel',maskTel(e.target.value))}/><//>
      <${Field} label="Quanto tempo por dia" id="kc-tp"><select id="kc-tp" value=${f.tempo} onChange=${e=>set('tempo',e.target.value)}>${KIDS_TEMPO.map(x=>html`<option key=${x} value=${x}>${x}</option>`)}</select><//></div>
    <span className="small b">Dias que vai participar</span><div className="slots">${dias.map(x=>{const on=f.dias.includes(x);return html`<button type="button" key=${x} className=${'slot'+(on?' on':'')} aria-pressed=${on} onClick=${()=>set('dias',on?f.dias.filter(y=>y!==x):[...f.dias,x])}>${fdate(x)}</button>`})}</div>
    <${Field} label="Alergias ou cuidados (opcional)" id="kc-a"><input id="kc-a" maxLength="140" value=${f.alergia} onChange=${e=>set('alergia',e.target.value)}/><//>
    <${DocFicticio} id="kc-d" label="Documento da criança (certidão de nascimento ou RG)" value=${f.doc} onChange=${v=>set('doc',v)}/>
    <span className="tiny muted">Crianças de 3 a 12 anos, com monitores, das 9h às 18h. Sem custo para hóspedes. Só o responsável cadastrado pode buscar a criança.</span>
    <button type="button" className="btn btn-gold" disabled=${busy} onClick=${ok}>${busy?'Salvando…':'Cadastrar na área kids'}</button><${MeusAgendamentos} tipo="kids"/></div>`}

function LazerFoto({img,h}){return html`<div style=${{position:'relative',height:h||150,overflow:'hidden',borderRadius:14,background:'var(--ph2)'}}><img src=${IMG+img+'.jpg'} alt="" style=${COVER}/></div>`}

function LazerDetalhe({l,onClose}){const {d}=useApp();const [rest,setRest]=useState(null);const [diaC,setDiaC]=useState(0);const [bar,setBar]=useState(null);const fe=lazerStatus(d,l);
  let corpo=null;
  if(l.id==='piscina')corpo=html`<div className="card row nowrap" style=${{gap:10}}><${Icon} n="clock" s=${20}/><div><div className="b">Todos os dias, das 6h à meia-noite</div><div className="tiny muted">Salva-vidas das 8h às 20h · crianças só com um adulto responsável</div></div></div>
    <div className="pisc-grid">${PISCINAS.map(p=>html`<div key=${p.nome} className="card stack tight pisc-card"><div className="pisc-img"><img src=${IMG+p.img+'.jpg'} alt=${p.nome} style=${COVER}/></div><div className="row between nowrap"><span className="b" style=${{color:'var(--heading)'}}>${p.nome}</span><span className=${'pill '+(/Criança/.test(p.publico)?'s-gold':'s-vist')}>${/Criança/.test(p.publico)?'Infantil':'Adulto'}</span></div>
      <div className="line-item small"><span className="muted">Para</span><span>${p.publico}</span></div><div className="line-item small"><span className="muted">Formato</span><span style=${{textAlign:'right'}}>${p.formato}</span></div><div className="line-item small"><span className="muted">Profundidade</span><b>${p.prof}</b></div><div className="line-item small"><span className="muted">Tamanho</span><span>${p.tam}</span></div><div className="line-item small"><span className="muted">Água</span><span>${p.temp}</span></div></div>`)}</div>`;
  else if(l.id==='spa')corpo=html`<${LazerFoto} img="exp-spa"/><div className="card stack tight"><span className="b">Serviços</span>${SPA_SERV.map(([n,dur,p])=>html`<div key=${n} className="line-item small"><span>${n} <span className="muted">· ${dur}</span></span><span className="num">${money(p)}</span></div>`)}<span className="tiny muted">Das 9h às 21h. Chegue 15 minutos antes. O valor vai para a conta do quarto.</span></div>
    <${LazerAgendar} tipo="spa" titulo="Spa" servicos=${SPA_SERV} horas=${SPA_HORAS} cap=${3} pessoasMax=${2}/>`;
  else if(l.id==='restaurante')corpo=rest?html`<button type="button" className="link small" style=${{alignSelf:'flex-start'}} onClick=${()=>setRest(null)}>← Voltar aos restaurantes</button><${LazerFoto} img=${rest.img} h=${130}/><h3>${rest.nome} · cardápio do dia</h3><span className="tiny muted">O cardápio muda todo dia. Veja hoje e os próximos dias:</span>
      <div className="slots">${[0,1,2,3,4,5,6].map(k=>{const dt=addDays(todayISO(),k);return html`<button type="button" key=${k} className=${'slot'+(diaC===k?' on':'')} onClick=${()=>setDiaC(k)}>${k===0?'Hoje':k===1?'Amanhã':new Date(dt+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}<i style=${{color:'inherit'}}>${fdate(dt)}</i></button>`})}</div>
      ${rest.servicos.map(([s,h])=>html`<div key=${s} className="card stack tight"><div className="row between nowrap"><span className="b" style=${{color:'var(--heading)'}}>${s}</span><span className="pill s-vist">${h}</span></div>${cardDoDia(rest.id,s,addDays(todayISO(),diaC)).map(([sec,its])=>html`<div key=${sec} className="stack tight card-sec"><span className="tiny b muted">${sec}</span><div className="card-itens">${its.map(it=>html`<span key=${it}>${it}</span>`)}</div></div>`)}</div>`)}`
    :html`<p className="small muted">São dois restaurantes. Toque em um deles para ver o cardápio do dia.</p><div className="lz-duo">${RESTAURANTES.map(r=>html`<button type="button" key=${r.id} className="card s-room lz-sub" onClick=${()=>setRest(r)}><${LazerFoto} img=${r.img} h=${140}/><div className="stack tight" style=${{padding:14,textAlign:'left'}}><span className="b" style=${{color:'var(--heading)',fontSize:16}}>${r.nome}</span><span className="tiny muted">${r.desc}</span>${r.servicos.map(([s,h])=>html`<span key=${s} className="tiny row nowrap" style=${{gap:6}}><${Icon} n="clock" s=${13}/><b>${s}</b> ${h}</span>`)}<span className="small b" style=${{color:'var(--gold-text)'}}>Ver cardápio do dia →</span></div></button>`)}</div>`;
  else if(l.id==='bar')corpo=bar?html`<button type="button" className="link small" style=${{alignSelf:'flex-start'}} onClick=${()=>setBar(null)}>← Voltar aos bares</button><${LazerFoto} img=${bar.img} h=${150}/>
      <div className="row between nowrap"><h3>${bar.nome}</h3>${bar.idade?html`<span className="pill s-sujo">+18</span>`:null}</div>
      <div className="card row nowrap" style=${{gap:10}}><${Icon} n="clock" s=${20}/><div><div className="b">Todos os dias, ${bar.horario}</div><div className="tiny muted">${bar.desc}</div></div></div>
      ${bar.reserva?html`<div className="note small"><${Icon} n="users" s=${16}/><span><b>Só para maiores de 18 anos.</b> Na entrada pedimos um documento com foto. Menores não entram, nem acompanhados.</span></div>
        <div className="card stack tight"><span className="b" style=${{color:'var(--heading)'}}>Menu do bar</span><span className="tiny muted">O que consumir vai para a conta do quarto.</span>
          ${LOUNGE_MENU.map(([sec,its])=>html`<div key=${sec} className="stack tight card-sec"><span className="tiny b muted">${sec}</span>${its.map(([n,pr])=>html`<div key=${n} className="line-item small"><span>${n}</span><span className="num">${money(pr)}</span></div>`)}</div>`)}</div>
        <${LazerAgendar} tipo="bar" titulo="Mesa no Bar Lounge" horas=${LOUNGE_HORAS} cap=${24} pessoasMax=${8} unidade="pessoa" nota="Só maiores de 18 anos. A reserva da mesa é grátis. O que consumir vai para a conta do quarto."/>`
      :html`<div className="note small" style=${{borderColor:'var(--s-ok)'}}><${Icon} n="check" s=${16}/><span><b>Não precisa agendar.</b> É só ir ao bar no horário de funcionamento, das 11h às 19h30. O que consumir vai para a conta do quarto.</span></div>`}`
    :html`<p className="small muted">São dois bares. Toque em um deles para ver os detalhes.</p><div className="lz-duo">${BARES.map(b=>html`<button type="button" key=${b.id} className="card s-room lz-sub" onClick=${()=>setBar(b)}><${LazerFoto} img=${b.img} h=${140}/><div className="stack tight" style=${{padding:14,textAlign:'left'}}><div className="row between nowrap"><span className="b" style=${{color:'var(--heading)',fontSize:16}}>${b.nome}</span><span className=${'pill '+(b.reserva?'s-gold':'s-ok')}>${b.reserva?'Com reserva':'Sem reserva'}</span></div><span className="tiny muted">${b.desc}</span><span className="tiny row nowrap" style=${{gap:6}}><${Icon} n="clock" s=${13}/>${b.horario}${b.idade?' · +18':''}</span><span className="tiny b" style=${{color:'var(--gold)'}}>${b.reserva?'Ver menu e reservar →':'Ver detalhes →'}</span></div></button>`)}</div>`;
  else if(l.id==='academia')corpo=html`<${LazerFoto} img="exp-academia"/><div className="card row nowrap" style=${{gap:10}}><${Icon} n="clock" s=${20}/><div><div className="b">Aberta 24 horas</div><div className="tiny muted">Agende o horário: até 10 pessoas por hora. Entrada com o cartão do quarto.</div></div></div>
    <${LazerAgendar} tipo="academia" titulo="Academia" horas=${ACAD_HORAS} cap=${10} pessoasMax=${2}/>
    <div className="card row nowrap" style=${{gap:10}}><${Icon} n="users" s=${20}/><div><div className="b">Quer treinar com um personal trainer?</div><div className="tiny muted">Das 6h às 21h, com profissional de educação física. R$ 90 por hora (alongamento: R$ 70), lançado na conta do quarto.</div></div></div>
    <${LazerAgendar} tipo="personal" titulo="Personal trainer" servicos=${PERSONAL_SERV} horas=${PERSONAL_HORAS} cap=${2} pessoasMax=${2} nota="Valor lançado na conta do quarto."/>`;
  else if(l.id==='kids')corpo=html`<${LazerFoto} img="exp-kids"/><div className="card row nowrap" style=${{gap:10}}><${Icon} n="users" s=${20}/><div><div className="b">Das 9h às 18h, com monitores</div><div className="tiny muted">Brinquedoteca, playground e recreação na piscina infantil. É preciso cadastrar a criança.</div></div></div><${KidsCadastro}/>`;
  return xPortal(html`<${Modal} title=${l.nome} wide=${true} onClose=${onClose}>${fe?html`<div className="note small" style=${{borderColor:'var(--s-sujo)'}}><${Icon} n="wrench" s=${16}/><span>Fechado hoje${fe.motivo?': '+fe.motivo:''}.</span></div>`:null}<p className="small">${l.desc}</p>${corpo}<//>`)}

/* =================== MAPA DO HOTEL (estilo parque) =================== */
const MAPA_LOCAIS=[
  {k:'1',nome:'Piscina adulto',lz:'piscina',x:250,y:150,cor:'#2F80C9',ic:'🏊'},
  {k:'2',nome:'Piscinas infantis',lz:'piscina',x:150,y:250,cor:'#2F80C9',ic:'🛟'},
  {k:'3',nome:'Spa e sauna',lz:'spa',x:600,y:150,cor:'#8E5BB5',ic:'💆'},
  {k:'4',nome:'Café Tatuyu',lz:'restaurante',x:520,y:330,cor:'#C2410C',ic:'☕'},
  {k:'5',nome:'Restaurante Rio Negro',lz:'restaurante',x:420,y:110,cor:'#C2410C',ic:'🍽️'},
  {k:'6',nome:'Bar da Piscina',lz:'bar',x:352,y:150,cor:'#B7791F',ic:'🍹'},
  {k:'7',nome:'Bar Lounge',lz:'bar',x:640,y:250,cor:'#B7791F',ic:'🍸'},
  {k:'8',nome:'Academia 24h',lz:'academia',x:270,y:350,cor:'#2F855A',ic:'🏋️'},
  {k:'9',nome:'Área kids',lz:'kids',x:120,y:360,cor:'#D53F8C',ic:'🧸'},
  {k:'E',nome:'Entrada',x:300,y:448,cor:'#1F7A3A',ic:'⬆'},
  {k:'S',nome:'Saída',x:540,y:448,cor:'#B42318',ic:'⬇'}];
function MapaHotel(){const {settings}=useApp();const [sel,setSel]=useState(null);const [lz,setLz]=useState(null);const at=settings.attractions||[];const s=MAPA_LOCAIS.find(x=>x.k===sel);
  const abrir=x=>{setSel(x.k)};
  return html`<div className="mapa-wrap"><div className="mapa-box"><svg viewBox="0 0 760 500" className="mapa-svg" role="img" aria-label="Mapa do hotel: o hotel no centro, com piscinas, spa, restaurantes, bares, academia, área kids, entrada e saída">
      <rect x="0" y="0" width="760" height="500" rx="18" className="mp-grama"/>
      <path d="M0 0 H760 V62 C640 92 520 50 380 72 C240 94 120 52 0 80 Z" className="mp-rio"/><text x="40" y="34" className="mp-rio-t">Rio Negro</text>
      <path d="M300 500 C300 440 330 400 380 360 M540 500 C540 440 510 400 460 360 M380 250 L250 150 M380 250 L150 250 M380 250 L600 150 M380 250 L520 330 M380 250 L420 110 M380 250 L352 150 M380 250 L640 250 M380 250 L270 350 M380 250 L120 360" className="mp-trilha"/>
      <ellipse cx="380" cy="250" rx="118" ry="78" className="mp-anel"/>
      <rect x="200" y="122" width="120" height="58" rx="22" className="mp-agua"/><path d="M110 232 q40 -26 80 0 q-6 34 -40 36 q-36 -4 -40 -36z" className="mp-agua"/><circle cx="190" cy="275" r="16" className="mp-agua"/>
      ${[[60,150],[90,120],[700,110],[720,180],[60,440],[100,470],[690,420],[720,460],[460,430],[380,440],[200,440],[480,200],[560,90],[690,320],[60,300]].map(([x,y],i)=>html`<g key=${i}><circle cx=${x} cy=${y} r="15" className="mp-arv"/><circle cx=${x+9} cy=${y-6} r="10" className="mp-arv2"/></g>`)}
      <g className="mp-hotel"><rect x="330" y="215" width="100" height="70" rx="12"/><text x="380" y="258" textAnchor="middle" className="mp-hotel-t">T</text><text x="380" y="304" textAnchor="middle" className="mp-lbl b">Hotel Tatuyu · recepção</text></g>
      ${MAPA_LOCAIS.map(x=>html`<g key=${x.k} className=${'mp-pin'+(sel===x.k?' on':'')} transform=${'translate('+x.x+' '+x.y+')'} onClick=${()=>abrir(x)} role="button" tabIndex="0" aria-label=${x.nome} onKeyDown=${e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir(x)}}}>
        <circle r=${sel===x.k?24:19} fill=${x.cor} className="mp-pin-c"/><text y="6" textAnchor="middle" className="mp-pin-i">${x.ic}</text><text y=${sel===x.k?42:36} textAnchor="middle" className="mp-lbl">${x.k}. ${x.nome}</text></g>`)}
      <g transform="translate(712 300)" className="mp-rosa"><circle r="20"/><text y="-6" textAnchor="middle">N</text><path d="M0 -2 L5 12 L0 8 L-5 12 Z"/></g></svg>
    ${s?html`<div className="card mapa-info"><span className="mapa-k" style=${{background:s.cor}}>${s.k}</span><div className="grow stack tight" style=${{gap:2}}><span className="b">${s.nome}</span><span className="tiny muted">${s.lz?(LAZER.find(l=>l.id===s.lz)||{}).horario:s.k==='E'?'Portaria 24 h · acesso de carros e pedestres':'Saída de veículos · valet na recepção'}</span></div>${s.lz?html`<button type="button" className="btn btn-sm btn-gold" onClick=${()=>setLz(LAZER.find(l=>l.id===s.lz))}>Ver detalhes</button>`:null}<button type="button" className="icon-btn sm" aria-label="Fechar" onClick=${()=>setSel(null)}><${Icon} n="x" s=${14}/></button></div>`:null}</div>
    <div className="stack"><span className="small b">Toque para localizar</span><div className="mapa-leg">${MAPA_LOCAIS.map(x=>html`<button type="button" key=${x.k} className=${'mapa-li'+(sel===x.k?' on':'')} onClick=${()=>setSel(sel===x.k?null:x.k)}><span className="mapa-k" style=${{background:x.cor}}>${x.k}</span>${x.nome}</button>`)}</div>
      ${settings.address&&html`<div className="row nowrap small"><${Icon} n="pin" s=${18}/>${settings.address}</div>`}<div className="row nowrap small"><${Icon} n="clock" s=${18}/>Check-in a partir das ${settings.checkinTime} · check-out até ${settings.checkoutTime}</div>
      ${at.length?html`<details className="small"><summary className="b">Perto do hotel (${at.length})</summary><div className="stack tight" style=${{marginTop:8}}>${at.map((a,k)=>html`<div key=${k} className="row nowrap"><${Icon} n="pin" s=${14}/><div className="grow"><span className="b">${a.name}</span> <span className="tiny muted">· ${a.cat} · ${a.dist}</span></div></div>`)}</div></details>`:null}</div>
    ${lz?html`<${LazerDetalhe} l=${lz} onClose=${()=>setLz(null)}/>`:null}</div>`}

if(typeof I18N!=='undefined')(o=>{for(const k in o)I18N[k]=o[k]})({"Coquetéis autorais": ["Signature cocktails", "Cócteles de autor"], "Clássicos": ["Classics", "Clásicos"], "Cervejas e vinhos": ["Beers and wines", "Cervezas y vinos"], "Sem álcool": ["Alcohol-free", "Sin alcohol"], "Petiscos": ["Bar snacks", "Picoteo"], "Caipirinha de cupuaçu": ["Cupuaçu caipirinha", "Caipiriña de cupuazú"], "Tatuyu Sour (cachaça, taperebá e limão)": ["Tatuyu Sour (cachaça, hog plum and lime)", "Tatuyu Sour (cachaza, jobo y limón)"], "Gin tônica de jambu": ["Jambu gin and tonic", "Gin tonic de jambú"], "Negroni amazônico": ["Amazonian Negroni", "Negroni amazónico"], "Mojito de açaí": ["Açaí mojito", "Mojito de asaí"], "Spritz de maracujá": ["Passion fruit spritz", "Spritz de maracuyá"], "Caipirinha de limão": ["Lime caipirinha", "Caipiriña de limón"], "Moscow Mule": ["Moscow Mule", "Moscow Mule"], "Aperol Spritz": ["Aperol Spritz", "Aperol Spritz"], "Margarita": ["Margarita", "Margarita"], "Dry Martini": ["Dry Martini", "Dry Martini"], "Old Fashioned": ["Old Fashioned", "Old Fashioned"], "Chope artesanal (400 ml)": ["Craft draft beer (400 ml)", "Cerveza artesanal de barril (400 ml)"], "Cerveja long neck": ["Bottled beer", "Cerveza en botella"], "Cerveja amazônica de açaí": ["Amazonian açaí beer", "Cerveza amazónica de asaí"], "Taça de vinho tinto": ["Glass of red wine", "Copa de vino tinto"], "Taça de vinho branco": ["Glass of white wine", "Copa de vino blanco"], "Taça de espumante": ["Glass of sparkling wine", "Copa de espumante"], "Suco de cupuaçu, açaí ou taperebá": ["Cupuaçu, açaí or hog plum juice", "Jugo de cupuazú, asaí o jobo"], "Soda italiana": ["Italian soda", "Soda italiana"], "Mocktail de frutas vermelhas": ["Berry mocktail", "Mocktail de frutos rojos"], "Água de coco": ["Coconut water", "Agua de coco"], "Refrigerante": ["Soft drink", "Refresco"], "Água mineral": ["Mineral water", "Agua mineral"], "Bolinho de pirarucu (6 un.)": ["Pirarucu fritters (6 pcs)", "Buñuelos de pirarucú (6 u.)"], "Dadinho de tapioca com geleia de pimenta": ["Tapioca cubes with pepper jelly", "Dados de tapioca con jalea de pimienta"], "Isca de tambaqui com molho tártaro": ["Tambaqui strips with tartar sauce", "Tiras de tambaquí con salsa tártara"], "Batata frita com queijo": ["Cheese fries", "Papas fritas con queso"], "Tábua de frios e queijos": ["Cold cuts and cheese board", "Tabla de fiambres y quesos"], "Pastel de carne seca (6 un.)": ["Dried beef pastries (6 pcs)", "Pasteles de carne seca (6 u.)"], "Camarão empanado": ["Breaded shrimp", "Camarones empanizados"], "Castanha-do-pará torrada": ["Roasted Brazil nuts", "Castañas de Brasil tostadas"], "← Voltar aos bares": ["← Back to the bars", "← Volver a los bares"], "Todos os dias,": ["Every day,", "Todos los días,"], "Só para maiores de 18 anos.": ["Adults only (18+).", "Solo para mayores de 18 años."], "Na entrada pedimos um documento com foto. Menores não entram, nem acompanhados.": ["We ask for a photo ID at the door. Minors may not enter, even with an adult.", "En la entrada pedimos un documento con foto. Los menores no entran, ni acompañados."], "Menu do bar": ["Bar menu", "Menú del bar"], "O que consumir vai para a conta do quarto.": ["Whatever you order goes on your room bill.", "Lo que consumas se carga a la cuenta de la habitación."], "Só maiores de 18 anos. A reserva da mesa é grátis. O que consumir vai para a conta do quarto.": ["Adults only (18+). Booking a table is free. Whatever you order goes on your room bill.", "Solo mayores de 18 años. Reservar la mesa es gratis. Lo que consumas se carga a la cuenta de la habitación."], "Não precisa agendar.": ["No booking needed.", "No hace falta reservar."], "É só ir ao bar no horário de funcionamento, das 11h às 19h30. O que consumir vai para a conta do quarto.": ["Just come to the bar during opening hours, 11 am to 7:30 pm. Whatever you order goes on your room bill.", "Solo ve al bar en el horario de atención, de 11 a 19:30 h. Lo que consumas se carga a la cuenta de la habitación."], "São dois bares. Toque em um deles para ver os detalhes.": ["There are two bars. Tap one to see the details.", "Hay dos bares. Toca uno para ver los detalles."], "Ver menu e reservar →": ["See menu and book →", "Ver menú y reservar →"], "Ver detalhes →": ["See details →", "Ver detalles →"], "Bar coberto no térreo, com vista para o rio, coquetéis autorais e música ambiente. Só para maiores de 18 anos. Precisa reservar a mesa.": ["Covered ground-floor bar with a river view, signature cocktails and background music. Adults only (18+). Table booking required.", "Bar cubierto en la planta baja, con vista al río, cócteles de autor y música ambiente. Solo para mayores de 18 años. Hay que reservar la mesa."]});
