/* Hotel Tatuyu: área "Pedidos" do hóspede — room service com cardápio, carrinho,
   agendamento da entrega, acompanhamento, cancelamento, avaliação e "pedir de novo".
   Os pedidos entram na Cozinha / A&B da equipe. Carregado antes do app.js. */

const PED_ITENS_NOVOS=[
  {id:'m11',category:'Café da manhã',name:'Café da manhã no quarto',desc:'Frutas, pães, frios, ovos, bolo, suco e café · serve 1',price:58,order:11},
  {id:'m12',category:'Café da manhã',name:'Tapioca de tucumã com queijo coalho',desc:'O "x-caboquinho" na tapioca',price:26,order:12},
  {id:'m13',category:'Café da manhã',name:'Cuscuz com ovo',desc:'Cuscuz de milho, ovo e manteiga',price:19,order:13},
  {id:'m14',category:'Sabores da Amazônia',name:'Tambaqui na brasa',desc:'Costela de tambaqui, baião e vinagrete · serve 2',price:136,order:14},
  {id:'m15',category:'Sabores da Amazônia',name:'Pirarucu de casaca',desc:'Pirarucu desfiado, banana frita e farofa',price:94,order:15},
  {id:'m16',category:'Sabores da Amazônia',name:'Tacacá',desc:'Tucupi, jambu, goma e camarão seco',price:34,order:16},
  {id:'m17',category:'Lanches',name:'X-caboquinho',desc:'Pão francês, tucumã, queijo coalho e banana pacovã',price:28,order:17},
  {id:'m18',category:'Sobremesas',name:'Açaí na tigela',desc:'500 ml com banana e granola',price:29,order:18},
  {id:'m19',category:'Sobremesas',name:'Mousse de cupuaçu',desc:'Receita da casa',price:22,order:19},
  {id:'m20',category:'Bebidas',name:'Suco de cupuaçu',desc:'Natural, 500 ml',price:18,order:20},
  {id:'m21',category:'Bebidas',name:'Guaraná da Amazônia',desc:'Lata 350 ml',price:9,order:21},
  {id:'m22',category:'Infantil',name:'Prato kids',desc:'Arroz, feijão, frango grelhado e batata frita',price:36,order:22},
  {id:'m23',category:'Infantil',name:'Mini hambúrguer com suco',desc:'Para crianças até 12 anos',price:32,order:23}];
const PED_CAT_ORDEM=['Café da manhã','Sabores da Amazônia','Pratos','Lanches','Infantil','Sobremesas','Bebidas'];
const PED_PREPARO={'Café da manhã':25,'Sabores da Amazônia':45,Pratos:40,Lanches:25,Infantil:25,Sobremesas:15,Bebidas:10};

/* acrescenta os itens novos ao cardápio já salvo (uma vez) */
function pedMigrar(b){if((b.__ped1||0)>=1)return;if(!b.menu)b.menu={};const ex=Object.values(b.menu).map(m=>String(m.name||'').toLowerCase());
  PED_ITENS_NOVOS.forEach(m=>{if(!b.menu[m.id]&&!ex.includes(m.name.toLowerCase()))b.menu[m.id]=Object.assign({available:true},m)});b.__ped1=1}

const pedHora=ms=>{const dt=new Date(ms);return String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0')};
/* horários para agendar: de 30 em 30 min, a partir de 1 h depois de agora, até 23:30 */
function pedHorarios(){const out=[];const dt=new Date(Date.now()+60*60000);dt.setSeconds(0,0);dt.setMinutes(dt.getMinutes()<30?30:60);
  const fim=new Date();fim.setHours(23,30,0,0);while(dt<=fim){out.push(dt.getTime());dt.setMinutes(dt.getMinutes()+30)}return out}
function pedPreparo(items,menu){let m=10;(items||[]).forEach(it=>{const x=(menu||[]).find(y=>y.name===it.name);const p=PED_PREPARO[x&&x.category]||30;if(p>m)m=p});return m+10}
/* previsão de chegada */
/* horário de cada etapa: o real (quando a cozinha marca) ou o previsto */
function pedEtapaHora(o,s){if(s==='novo')return {t:o.at,real:true};const t=o['t_'+s];if(t)return {t,real:true};if(o.status==='cancelado')return null;
  const fim=pedPrevisao(o)||o.at+40*60000;const base=o.agendadoPara?o.agendadoPara-((o.prevMin||40)*60000):o.at;
  const prev={preparo:base+5*60000,entrega:fim-10*60000,entregue:fim}[s];return {t:Math.max(prev,Date.now()),real:false}}
function pedHa(ms){const m=Math.max(0,Math.round((Date.now()-ms)/60000));return m<1?'agora mesmo':m<60?'há '+m+' min':'há '+Math.floor(m/60)+' h'+(m%60?' '+(m%60)+' min':'')}
function pedDur(a,b){const m=Math.max(0,Math.round((b-a)/60000));return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function pedPrevisao(o){if(o.status==='entregue'||o.status==='cancelado')return null;if(o.agendadoPara)return o.agendadoPara;return o.at+(o.prevMin||40)*60000}

function GuestPedidos({stay,go}){const {d,me}=useApp();const hosp=stay&&stay.status==='hospedado';
  const meus=(d.orders||[]).filter(o=>o.guestId===me.id).sort((a,b)=>b.at-a.at);const ativos=meus.filter(o=>o.status!=='entregue'&&o.status!=='cancelado');
  const reqAbertos=(d.requests||[]).filter(q=>q.guestId===me.id&&q.status!=='concluido'&&q.status!=='resolvido').length;
  const perdMeusNovos=(d.lostReports||[]).filter(x=>x.guestId===me.id&&perdNovasDoHotel(x,'hospede')).length;
  const [aba,setAba]=useState(()=>{const a=ls.get('tatuyu_ped_aba');if(a){ls.set('tatuyu_ped_aba','');return a}return ativos.length?'meus':'cardapio'});const [cart,setCart]=useState({});const [cat,setCat]=useState('Todos');const [q,setQ]=useState('');const [ver,setVer]=useState(null);const [checkout,setCheckout]=useState(false);
  const menu=(d.menu||[]).filter(m=>m.available!==false).sort((a,b)=>(a.order||0)-(b.order||0));
  const cats=['Todos'].concat(PED_CAT_ORDEM.filter(c=>menu.some(m=>m.category===c)),[...new Set(menu.map(m=>m.category))].filter(c=>!PED_CAT_ORDEM.includes(c)));
  /* mais pedidos: soma dos pedidos de todos os hóspedes */
  const cont={};(d.orders||[]).forEach(o=>(o.items||[]).forEach(it=>{cont[it.name]=(cont[it.name]||0)+it.qty}));const top=menu.slice().sort((a,b)=>(cont[b.name]||0)-(cont[a.name]||0)).filter(m=>cont[m.name]).slice(0,3).map(m=>m.id);
  const busca=q.trim().toLowerCase();const lista=menu.filter(m=>(cat==='Todos'||m.category===cat)&&(!busca||(m.name+' '+(m.desc||'')).toLowerCase().includes(busca)));
  const items=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>{const m=menu.find(x=>x.id===id);return m?{id,name:m.name,price:m.price,qty:n}:null}).filter(Boolean);
  const total=r2(items.reduce((s,x)=>s+x.price*x.qty,0));const cnt=items.reduce((s,x)=>s+x.qty,0);
  const add=(id,n)=>setCart(Object.assign({},cart,{[id]:Math.max(0,Math.min(20,(cart[id]||0)+n))}));
  function pedirDeNovo(o){const c={};(o.items||[]).forEach(it=>{const m=menu.find(x=>x.name===it.name);if(m)c[m.id]=(c[m.id]||0)+it.qty});if(!Object.keys(c).length)return toast('Esses itens não estão mais no cardápio.');setCart(c);setAba('cardapio');setCheckout(true)}
  return html`<div className="stack">
    <div className="seg" role="tablist" aria-label="Pedidos">${[['cardapio','Comida e bebida'],['servicos','Limpeza e manutenção'],['meus','Acompanhar'+(ativos.length+reqAbertos?' ('+(ativos.length+reqAbertos)+')':'')],['perdidos','Achados e perdidos'+(perdMeusNovos?' ('+perdMeusNovos+')':'')]].map(([k,l])=>html`<button key=${k} role="tab" aria-selected=${aba===k} className=${'chip'+(aba===k?' on':'')} aria-pressed=${aba===k} onClick=${()=>setAba(k)}>${l}</button>`)}</div>
    ${aba==='cardapio'?html`
      ${!hosp?html`<div className="note"><${Icon} n="key" s=${18}/><span>Você pode ver o cardápio agora. Os pedidos ficam liberados depois do check-in e entram na conta do quarto.</span></div>`:html`<div className="note"><${Icon} n="cloche" s=${18}/><span>Entrega no quarto ${stay.roomNumber} das 6h às 23h30. ${stay.paid?'Sua hospedagem já está paga: os pedidos são pagos na entrega (Pix ou cartão) ou com pontos.':'Tudo entra na conta do quarto e é pago no check-out.'}</span></div>`}
      <div className="search-in"><${Icon} n="search" s=${18}/><input aria-label="Buscar no cardápio" placeholder="Buscar prato, lanche, bebida…" value=${q} onChange=${e=>setQ(e.target.value)}/></div>
      <div className="chips" role="group" aria-label="Categorias do cardápio">${cats.map(c=>html`<button key=${c} className="chip" aria-pressed=${cat===c} onClick=${()=>setCat(c)}>${c}</button>`)}</div>
      <div className="g-grid">${lista.map((m,k)=>html`<div key=${m.id} className="card row nowrap ped-item" style=${{padding:10}}><button className="ped-foto" aria-label=${'Ver '+m.name} onClick=${()=>setVer(m)}><${Photo} i=${k+1} w=${72} h=${72} label=${m.name} src=${menuImg(m)}/></button>
        <div className="grow stack tight" style=${{gap:2,minWidth:0}}><span className="b">${m.name}${top.includes(m.id)?html` <span className="pill s-gold tiny">Mais pedido</span>`:null}</span><span className="tiny muted">${m.desc}</span><span className="row nowrap" style=${{gap:8}}><b className="num" style=${{color:'var(--heading)'}}>${money(m.price)}</b><span className="tiny muted">· ${PED_PREPARO[m.category]||30} min</span></span></div>
        ${cart[m.id]?html`<div className="row nowrap" style=${{gap:8}}><button className="icon-btn sm" aria-label=${'Remover um '+m.name} onClick=${()=>add(m.id,-1)}><${Icon} n="minus" s=${16}/></button><b>${cart[m.id]}</b><button className="icon-btn sm" aria-label=${'Adicionar um '+m.name} onClick=${()=>add(m.id,1)}><${Icon} n="plus" s=${16}/></button></div>`:html`<button className="icon-btn sm" aria-label=${'Adicionar '+m.name} disabled=${!hosp} onClick=${()=>add(m.id,1)}><${Icon} n="plus" s=${16}/></button>`}</div>`)}</div>
      ${!lista.length?html`<div className="card empty small">Nada encontrado. Tente outra palavra ou categoria.</div>`:null}
      ${cnt>0?html`<div className="cart-bar"><button className="btn btn-gold btn-lg btn-block" style=${{justifyContent:'space-between'}} onClick=${()=>setCheckout(true)}><span>${cnt} ite${cnt>1?'ns':'m'} · Ver pedido</span><span className="num">${money(total)}</span></button></div>`:null}`
    :aba==='servicos'?html`<${ServicosQuarto} stay=${stay} hosp=${hosp} onFeito=${()=>setAba('meus')}/>`
    :aba==='perdidos'?html`<${PerdidosHospede} stay=${stay}/>`
    :html`<${MeusPedidos} meus=${meus} onPedirDeNovo=${pedirDeNovo} onCardapio=${()=>setAba('cardapio')}/><${MinhasSolicitacoes}/>`}
    ${ver?html`<${Modal} title=${ver.name} onClose=${()=>setVer(null)}><${Photo} i=${1} w=${'100%'} h=${200} label=${ver.name} src=${menuImg(ver)}/><p className="small">${ver.desc}</p><div className="line-item"><span>${ver.category} · preparo ${PED_PREPARO[ver.category]||30} min</span><b className="num">${money(ver.price)}</b></div>
      <button className="btn btn-gold btn-lg" disabled=${!hosp} onClick=${()=>{add(ver.id,1);setVer(null);toast(ver.name+' no seu pedido.')}}>${hosp?'Adicionar ao pedido':'Disponível depois do check-in'}</button><//>`:null}
    ${checkout&&items.length?html`<${PedidoModal} inicial=${items.map(x=>({menuId:x.id,qty:x.qty}))} stay=${stay} onClose=${()=>setCheckout(false)} onDone=${()=>{setCart({});setCheckout(false);setAba('meus')}}/>`:null}</div>`}

/* ---------- questionário do pedido (site e app): itens → entrega → pagamento → revisar ---------- */
const PED_ADIC={'Pratos':[['Arroz extra',8],['Farofa extra',6],['Porção de batata frita',14],['Salada da casa',12]],
  'Sabores da Amazônia':[['Farinha d\'água',5],['Banana pacovã frita',9],['Baião extra',12],['Pimenta murupi',0]],
  'Lanches':[['Batata frita',12],['Queijo extra',6],['Bacon',7],['Ovo',4]],
  'Café da manhã':[['Ovos mexidos',9],['Tapioca extra',12],['Suco extra',10],['Frutas extras',11]],
  'Infantil':[['Suco extra',8],['Sobremesa infantil',9]],
  'Sobremesas':[['Bola de sorvete',8],['Calda de chocolate',5]],
  'Bebidas':[['Gelo e limão',0],['Tamanho grande (+300 ml)',6]]};
const PED_PAG={conta:['Conta do quarto','Paga no check-out, junto com a estadia','key'],pix:['Pix na entrega','O garçom leva o QR Code na maquininha','dollar'],cartao:['Cartão na entrega','Crédito ou débito na maquininha','receipt'],pontos:['Pontos do Clube','100 pontos = R$ 5','star']};
const pedTaxaServico=d=>{const t=(d.taxas||[]).find(x=>x.id==='tx_servico');return t&&t.ativo!==false?+t.valor||0:0};
const pedLinhaUnit=(l,menu)=>{const m=menu.find(x=>x.id===l.menuId);const ad=(PED_ADIC[m&&m.category]||[]).filter(([n])=>l.adic[n]).reduce((s,[,p])=>s+p,0);return r2((m?m.price:0)+ad)};

function PedidoModal({inicial,stay,onClose,onDone}){const {d,me}=useApp();const menu=(d.menu||[]).filter(m=>m.available!==false).sort((a,b)=>(a.order||0)-(b.order||0));
  const novaLinha=(menuId,qty)=>({key:uid(),menuId,qty:qty||1,adic:{},obs:''});
  const [linhas,setLinhas]=useState(()=>(inicial||[]).filter(x=>menu.some(m=>m.id===x.menuId)).map(x=>novaLinha(x.menuId,x.qty)));
  const [passo,setPasso]=useState(0);const [mais,setMais]=useState(!(inicial||[]).length);const [busca,setBusca]=useState('');
  const hs=pedHorarios();const [quando,setQuando]=useState('agora');const [hora,setHora]=useState(hs[0]||'');const [talheres,setTalheres]=useState(1);const [porta,setPorta]=useState(false);const [note,setNote]=useState('');
  const pago=!!(stay&&stay.paid);   /* hospedagem já paga: não tem como juntar o pedido com o pagamento do hotel */
  const PAGS=Object.entries(PED_PAG).filter(([k])=>!(pago&&k==='conta'));
  const [pag,setPag]=useState(pago?'pix':'conta');const [busy,setBusy]=useState(false);
  const setL=(key,patch)=>setLinhas(linhas.map(l=>l.key===key?Object.assign({},l,patch):l));
  const subtotal=r2(linhas.reduce((s,l)=>s+pedLinhaUnit(l,menu)*l.qty,0));const pct=pedTaxaServico(d);const taxa=r2(subtotal*pct/100);const total=r2(subtotal+taxa);
  const ptsPrec=Math.ceil(total/5)*100;const saldo=me.points||0;
  const itensPed=linhas.map(l=>{const m=menu.find(x=>x.id===l.menuId)||{};return {name:m.name,qty:l.qty,base:m.price,price:pedLinhaUnit(l,menu),adicionais:(PED_ADIC[m.category]||[]).filter(([n])=>l.adic[n]).map(([n,p])=>p?n+' (+'+money(p)+')':n),obs:l.obs.trim()}});
  const prev=pedPreparo(itensPed,menu);
  const PASSOS=['Itens','Entrega','Pagamento','Revisar'];
  function avancar(){if(passo===0&&!linhas.length)return toast('Escolha pelo menos um item.');if(passo===1&&quando==='agendar'&&!hora)return toast('Escolha o horário da entrega.');if(passo===2&&pag==='pontos'&&saldo<ptsPrec)return toast('Pontos insuficientes para este pedido.');setPasso(passo+1)}
  async function enviar(){setBusy(true);try{const num=1000+Math.floor(Math.random()*9000);const at=Date.now();const agendadoPara=quando==='agendar'?Number(hora):null;
      await Store.add('orders',{num,guestId:me.id,guestName:me.name,reservationId:stay.id,room:stay.roomNumber,items:itensPed,subtotal,taxaServico:taxa,taxaPct:pct,total,pagamento:pag,ptsUsados:pag==='pontos'?ptsPrec:0,note:note.trim(),talheres,deixarNaPorta:porta,agendadoPara,prevMin:prev,status:'novo',at});
      if(pag==='conta'){await Store.add('charges',{reservationId:stay.id,desc:'Room service #'+num,amount:subtotal,category:'aeb',pontuado:true,at});if(taxa>0)await Store.add('charges',{reservationId:stay.id,desc:'Taxa de serviço '+pct+'% · room service #'+num,amount:taxa,category:'aeb',taxaId:'tx_servico',pontuado:true,at})}
      else if(pag==='pix'||pag==='cartao')await Store.add('transactions',{type:'in',amount:total,desc:'Room service #'+num+' · quarto '+stay.roomNumber+' ('+PED_PAG[pag][0]+')',category:'aeb',method:pag,at});
      if(pag==='pontos')await ganharPontos(me.id,-ptsPrec,'Room service #'+num+' pago com pontos','uso');else await ganharPontos(me.id,Math.floor(total),'Room service #'+num,'compras');
      audit(me,'Fez o pedido de room service #'+num+' ('+money(total)+' · '+PED_PAG[pag][0]+')'+(agendadoPara?' para '+pedHora(agendadoPara):''));
      toast(agendadoPara?'Pedido #'+num+' agendado para '+pedHora(agendadoPara)+'.':'Pedido #'+num+' enviado para a cozinha. Chega até '+pedHora(at+prev*60000)+'.');onDone&&onDone()}
    catch(e){toast('Não foi possível enviar o pedido.');setBusy(false)}}
  const lista=menu.filter(m=>!busca.trim()||(m.name+' '+(m.desc||'')+' '+m.category).toLowerCase().includes(busca.trim().toLowerCase()));
  return html`<${Modal} title="Fazer pedido no quarto" onClose=${onClose} wide=${true}>
    <div className="ped-passos" aria-label="Etapas do pedido">${PASSOS.map((p,i)=>html`<button key=${p} type="button" className=${'ped-passo'+(i===passo?' on':'')+(i<passo?' ok':'')} disabled=${i>passo} onClick=${()=>i<passo&&setPasso(i)}><span>${i<passo?'✓':i+1}</span>${p}</button>`)}</div>
    ${passo===0?html`<div className="stack">
        ${linhas.map(l=>{const m=menu.find(x=>x.id===l.menuId)||{};const ad=PED_ADIC[m.category]||[];return html`<div key=${l.key} className="card stack tight ped-linha"><div className="row nowrap" style=${{gap:12,alignItems:'flex-start'}}><${Photo} i=${1} w=${64} h=${64} label=${m.name} src=${menuImg(m)}/>
            <div className="grow stack tight" style=${{gap:2,minWidth:0}}><b>${m.name}</b><span className="tiny muted">${m.desc}</span><span className="small num">${money(pedLinhaUnit(l,menu))} cada${pedLinhaUnit(l,menu)!==m.price?html` <span className="tiny muted">(${money(m.price)} + adicionais)</span>`:null}</span></div>
            <div className="stack tight" style=${{alignItems:'flex-end'}}><div className="row nowrap" style=${{gap:8}}><button className="icon-btn sm" aria-label=${'Diminuir '+m.name} onClick=${()=>l.qty>1?setL(l.key,{qty:l.qty-1}):setLinhas(linhas.filter(x=>x.key!==l.key))}><${Icon} n="minus" s=${14}/></button><b>${l.qty}</b><button className="icon-btn sm" aria-label=${'Aumentar '+m.name} onClick=${()=>setL(l.key,{qty:Math.min(20,l.qty+1)})}><${Icon} n="plus" s=${14}/></button></div><b className="num">${money(pedLinhaUnit(l,menu)*l.qty)}</b></div></div>
          ${ad.length?html`<div className="stack tight"><span className="tiny b">Acrescentar</span><div className="row" style=${{gap:6}}>${ad.map(([n,p])=>html`<button key=${n} type="button" className="chip" aria-pressed=${!!l.adic[n]} onClick=${()=>setL(l.key,{adic:Object.assign({},l.adic,{[n]:!l.adic[n]})})}>${n} · ${p?'+'+money(p):'grátis'}</button>`)}</div></div>`:null}
          <div className="row nowrap" style=${{gap:8}}><input aria-label=${'Tirar ou trocar algo em '+m.name} placeholder="Tirar ou trocar algo? Ex.: sem cebola, ponto da carne, sem gelo" value=${l.obs} onChange=${e=>setL(l.key,{obs:e.target.value})}/><button className="btn btn-sm" onClick=${()=>setLinhas(linhas.filter(x=>x.key!==l.key))}>Remover</button></div></div>`})}
        ${!linhas.length?html`<div className="card empty small">Seu pedido está vazio. Adicione itens abaixo.</div>`:null}
        <button type="button" className="btn" style=${{alignSelf:'flex-start'}} onClick=${()=>setMais(!mais)}><${Icon} n=${mais?'minus':'plus'} s=${16}/>${mais?'Fechar o cardápio':'Adicionar mais itens'}</button>
        ${mais?html`<div className="card stack tight"><div className="search-in"><${Icon} n="search" s=${16}/><input aria-label="Buscar no cardápio" placeholder="Buscar prato, lanche, bebida…" value=${busca} onChange=${e=>setBusca(e.target.value)}/></div>
          <div className="ped-mais">${lista.map(m=>{const ja=linhas.filter(l=>l.menuId===m.id).reduce((s,l)=>s+l.qty,0);return html`<div key=${m.id} className="row between nowrap" style=${{padding:'8px 0',borderTop:'1px solid var(--line)'}}><div className="stack tight" style=${{gap:0,minWidth:0}}><span className="small b">${m.name}${ja?html` <span className="pill s-gold tiny">${ja} no pedido</span>`:null}</span><span className="tiny muted">${m.category} · ${money(m.price)}</span></div><button className="icon-btn sm" aria-label=${'Adicionar '+m.name} onClick=${()=>{setLinhas(linhas.concat([novaLinha(m.id,1)]));toast(m.name+' adicionado.')}}><${Icon} n="plus" s=${16}/></button></div>`})}</div></div>`:null}
        <div className="line-item b"><span>Subtotal dos itens</span><span className="num">${money(subtotal)}</span></div></div>`
    :passo===1?html`<div className="stack"><div className="stack tight"><span className="small b">Quando entregar</span><div className="row"><button type="button" className="chip" aria-pressed=${quando==='agora'} onClick=${()=>setQuando('agora')}>Agora · cerca de ${prev} min</button><button type="button" className="chip" aria-pressed=${quando==='agendar'} disabled=${!hs.length} onClick=${()=>setQuando('agendar')}>Agendar horário</button></div>
        ${quando==='agendar'?html`<select aria-label="Horário da entrega" value=${hora} onChange=${e=>setHora(e.target.value)}>${hs.map(h=>html`<option key=${h} value=${h}>Hoje às ${pedHora(h)}</option>`)}</select>`:null}</div>
      <div className="note"><${Icon} n="door" s=${18}/><span>Entrega no quarto ${stay.roomNumber}.</span></div>
      <${Stepper} label="Talheres e guardanapos para" value=${talheres} max=${8} onChange=${setTalheres}/>
      <label className="check"><input type="checkbox" checked=${porta} onChange=${e=>setPorta(e.target.checked)}/>Deixar na porta e bater (sem entrar no quarto)</label>
      <${Field} label="Recado para a cozinha (opcional)" id="pm-n"><textarea id="pm-n" placeholder="Ex.: alergia a camarão, é aniversário, trazer sal à parte" value=${note} onChange=${e=>setNote(e.target.value)}></textarea><//></div>`
    :passo===2?html`<div className="stack">${pago?html`<div className="note"><${Icon} n="check" s=${18}/><span>Sua hospedagem já está paga, então o pedido não entra na conta do hotel. Pague na entrega (Pix ou cartão) ou com seus pontos.</span></div>`:null}${PAGS.map(([k,[l,s,ic]])=>{const off=k==='pontos'&&saldo<ptsPrec;return html`<label key=${k} className=${'pay-opt'+(pag===k?' on':'')} style=${off?{opacity:.5}:null}><input type="radio" name="pm-pag" disabled=${off} checked=${pag===k} onChange=${()=>setPag(k)}/><span className="mt-ic"><${Icon} n=${ic} s=${18}/></span><span className="grow stack tight" style=${{gap:0}}><span className="b">${l}</span><span className="tiny muted">${k==='pontos'?'Precisa de '+ptsPrec.toLocaleString('pt-BR')+' pontos · você tem '+saldo.toLocaleString('pt-BR'):s}</span></span></label>`})}
      <p className="tiny muted">${pag==='pontos'?'Pedidos pagos com pontos não geram pontos novos.':'Você ganha '+Math.floor(total).toLocaleString('pt-BR')+' pontos com este pedido (1 por real).'}</p></div>`
    :html`<div className="stack"><div className="card">${itensPed.map((it,i)=>html`<div key=${i} className="stack tight" style=${{padding:'6px 0'}}><div className="line-item"><span><b>${it.qty}×</b> ${it.name}</span><span className="num">${money(it.price*it.qty)}</span></div>${it.adicionais.length?html`<span className="tiny muted">+ ${it.adicionais.join(', ')}</span>`:null}${it.obs?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>Obs.: ${it.obs}</span>`:null}</div>`)}
        <div className="divider"></div><div className="line-item"><span>Subtotal</span><span className="num">${money(subtotal)}</span></div>${pct?html`<div className="line-item"><span>Taxa de serviço (${pct}% sobre os itens)</span><span className="num">${money(taxa)}</span></div>`:null}
        <div className="line-item b"><span>Total</span><span className="num">${money(total)}</span></div></div>
      <div className="regras-grid"><div className="regra"><span className="mt-ic"><${Icon} n="clock" s=${18}/></span><div className="stack tight" style=${{gap:2}}><b className="small">Entrega</b><span className="small muted">${quando==='agendar'?'Hoje às '+pedHora(Number(hora)):'Agora, em cerca de '+prev+' min'} · quarto ${stay.roomNumber}${porta?' · deixar na porta':''} · ${talheres} talher(es)</span></div></div>
        <div className="regra"><span className="mt-ic"><${Icon} n=${PED_PAG[pag][2]} s=${18}/></span><div className="stack tight" style=${{gap:2}}><b className="small">Pagamento</b><span className="small muted">${PED_PAG[pag][0]}${pag==='pontos'?' · '+ptsPrec.toLocaleString('pt-BR')+' pontos':''}</span></div></div></div>
      ${note.trim()?html`<span className="small muted">Recado: ${note.trim()}</span>`:null}
      <p className="tiny muted">A taxa de serviço não é um valor fixo: é ${pct}% do que você pediu e vai para a equipe. Enquanto a cozinha não começar, dá para cancelar em Pedidos › Acompanhar.</p></div>`}
    <div className="row between" style=${{marginTop:6}}><button className="btn" onClick=${()=>passo?setPasso(passo-1):onClose()}>${passo?'← Voltar':'Cancelar'}</button>
      <div className="row nowrap" style=${{gap:10}}><span className="small">Total <b className="num">${money(total)}</b></span>${passo<3?html`<button className="btn btn-gold" onClick=${avancar}>Continuar →</button>`:html`<button className="btn btn-gold btn-lg" disabled=${busy} onClick=${enviar}>${busy?'Enviando…':quando==='agendar'?'Agendar pedido':'Enviar pedido'}</button>`}</div></div><//>`}

function MeusPedidos({meus,onPedirDeNovo,onCardapio}){const {d,me}=useApp();const ativos=meus.filter(o=>o.status!=='entregue'&&o.status!=='cancelado');const hist=meus.filter(o=>o.status==='entregue'||o.status==='cancelado');
  const [,tick]=useState(0);useEffect(()=>{const t=setInterval(()=>tick(x=>x+1),15000);return()=>clearInterval(t)},[]);
  async function cancelar(o){await Store.update('orders',o.id,{status:'cancelado',t_cancelado:Date.now(),canceladoPor:'hóspede'});const pg=o.pagamento||'conta';const at=Date.now();
    if(pg==='conta'&&o.reservationId){await Store.add('charges',{reservationId:o.reservationId,desc:'Estorno room service #'+o.num+' (cancelado)',amount:-(o.subtotal!=null?o.subtotal:o.total),category:'aeb',pontuado:true,at});if(o.taxaServico>0)await Store.add('charges',{reservationId:o.reservationId,desc:'Estorno taxa de serviço #'+o.num,amount:-o.taxaServico,category:'aeb',taxaId:'tx_servico',pontuado:true,at})}
    else if(pg==='pix'||pg==='cartao')await Store.add('transactions',{type:'out',amount:o.total,desc:'Estorno room service #'+o.num+' (cancelado)',category:'aeb',method:pg,at});
    if(pg==='pontos')await ganharPontos(me.id,o.ptsUsados||0,'Pontos devolvidos · pedido #'+o.num+' cancelado','uso');else await ganharPontos(me.id,-Math.floor(o.total||0),'Estorno room service #'+o.num,'compras');
    audit(me,'Cancelou o pedido de room service #'+o.num);toast('Pedido #'+o.num+' cancelado. '+(pg==='pontos'?'Seus pontos voltaram.':pg==='conta'?'O valor saiu da sua conta.':'O valor será estornado.'))}
  async function avaliar(o,n){await Store.update('orders',o.id,{nota:n});toast('Obrigado pela avaliação!');await bonusPontos(d,me.id,'pedidoNota',o.id)}
  const ETAPAS=['novo','preparo','entrega','entregue'];
  if(!meus.length)return html`<div className="card empty"><${Icon} n="cloche" s=${28}/>Você ainda não fez nenhum pedido.<button className="btn btn-gold" onClick=${onCardapio}>Ver o cardápio</button></div>`;
  return html`${ativos.length?html`<h3>Em andamento</h3>`:null}
    ${ativos.map(o=>{const pv=pedPrevisao(o);const agFut=o.agendadoPara&&o.agendadoPara>Date.now()&&o.status==='novo';return html`<div key=${o.id} className="card brand stack">
      <div className="row between nowrap"><span className="b">Pedido #${o.num} · ${ORDER_ST[o.status][0]}</span><span className="small num" style=${{color:'var(--on-brand-muted)'}}>${money(o.total)}</span></div>
      <span className="small" style=${{color:'var(--gold)'}}>${agFut?'Agendado para hoje às '+pedHora(o.agendadoPara):pv?'Previsão de chegada: até '+pedHora(Math.max(pv,Date.now()))+(pv<Date.now()?' (atrasou um pouco, já está a caminho)':''):''}</span>
      <span className="tiny" style=${{color:'var(--on-brand-muted)'}}>Feito às ${pedHora(o.at)} · ${ORDER_ST[o.status][0].toLowerCase()} ${pedHa(o['t_'+o.status]||o.at)} · atualiza sozinho</span>
      <div className="tracker">${ETAPAS.map((s,k)=>{const h=pedEtapaHora(o,s);const feito=ETAPAS.indexOf(o.status)>=k;return html`<div key=${s} className=${feito?'on':''} style=${{color:'var(--on-brand-muted)'}}><i></i>${ORDER_ST[s][0]}${h?html`<span className=${'trk-h'+(feito?' ok':'')}>${feito?pedHora(h.t):'~'+pedHora(h.t)}</span>`:null}</div>`})}</div>
      <span className="tiny" style=${{color:'var(--on-brand-muted)'}}>${(o.items||[]).map(it=>it.qty+'× '+it.name).join(' · ')}</span>
      ${o.status==='novo'?html`<${ConfirmBtn} label="Cancelar pedido" confirmLabel="Sim, cancelar" onConfirm=${()=>cancelar(o)}/>`:html`<span className="tiny" style=${{color:'var(--on-brand-muted)'}}>A cozinha já começou: para mudar algo, fale com a recepção pelo chat.</span>`}</div>`})}
    ${hist.length?html`<h3>Pedidos anteriores</h3>${hist.map(o=>html`<div key=${o.id} className="card stack tight">
      <div className="row between nowrap"><span className="b">Pedido #${o.num}</span><span className=${'pill s-'+(o.status==='cancelado'?'blk':'ok')}>${ORDER_ST[o.status][0]}</span></div>
      <span className="tiny muted">${new Date(o.at).toLocaleDateString('pt-BR')} às ${pedHora(o.at)} · ${money(o.total)}${o.status==='entregue'&&o.t_entregue?' · levou '+pedDur(o.at,o.t_entregue):''}</span>
      <span className="tiny muted">${o.status==='cancelado'?'Cancelado às '+pedHora(o.t_cancelado||o.at):ETAPAS.filter(s=>s==='novo'||o['t_'+s]).map(s=>ORDER_ST[s][0]+' '+pedHora(s==='novo'?o.at:o['t_'+s])).join(' → ')}</span><span className="small">${(o.items||[]).map(it=>it.qty+'× '+it.name).join(' · ')}</span>
      ${o.status==='entregue'?html`<div className="row between"><div className="row nowrap" style=${{gap:2}} role="group" aria-label="Avalie o pedido">${[1,2,3,4,5].map(n=>html`<button key=${n} className="icon-btn sm" style=${{color:(o.nota||0)>=n?'var(--gold)':'var(--muted)'}} aria-label=${n+' estrela'+(n>1?'s':'')} onClick=${()=>avaliar(o,n)}><${Icon} n="star" s=${16}/></button>`)}</div><button className="btn btn-sm" onClick=${()=>onPedirDeNovo(o)}>Pedir de novo</button></div>`:null}</div>`)}`:null}`}


/* ---------- limpeza, amenities e manutenção (vão para Governança e Manutenção) ---------- */
const PED_SERV=[['limpeza','Limpeza do quarto','sparkle','Arrumação, troca de toalhas e roupa de cama'],['amenities','Amenities e itens extras','box','Toalhas, travesseiro, cobertor, kit de higiene, berço'],['manutencao','Algo quebrado ou com defeito','wrench','Ar-condicionado, chuveiro, TV, internet, fechadura, lâmpada'],['troca','Preciso trocar de quarto','door','Algo quebrou, barulho, cheiro ou outro problema: a recepção troca você de quarto']];
function ServicosQuarto({stay,hosp,onFeito}){const [modal,setModal]=useState(null);
  return html`${!hosp?html`<div className="note"><${Icon} n="key" s=${18}/><span>As solicitações ficam liberadas durante a estadia, depois do check-in.</span></div>`:html`<div className="note"><${Icon} n="door" s=${18}/><span>Quarto ${stay.roomNumber}. A equipe recebe na hora e você acompanha em "Acompanhar".</span></div>`}
    ${PED_SERV.map(([k,l,ic,sub])=>html`<button key=${k} className="card row nowrap ped-serv" disabled=${!hosp} onClick=${()=>setModal(k)}><span className="mt-ic"><${Icon} n=${ic} s=${22}/></span><span className="grow stack tight" style=${{gap:2,textAlign:'left'}}><span className="b">${l}</span><span className="tiny muted">${sub}</span></span><${Icon} n="next" s=${18}/></button>`)}
    ${typeof RecreacaoBotao==='function'?html`<${RecreacaoBotao} stay=${stay}/>`:null}
    <div className="card row nowrap"><span className="mt-ic"><${Icon} n="chat" s=${22}/></span><span className="grow small">Urgência (vazamento, falta de energia, segurança)? Ligue <b>9</b> do telefone do quarto ou fale pelo chat.</span></div>
    ${modal==='troca'?html`<${TrocaQuartoModal} stay=${stay} onClose=${()=>{setModal(null);onFeito()}}/>`:modal?html`<${RequestModal} type=${modal} stay=${stay} onClose=${()=>{setModal(null);onFeito()}}/>`:null}`}

function MinhasSolicitacoes(){const {d,me}=useApp();const l=(d.requests||[]).filter(q=>q.guestId===me.id).sort((a,b)=>b.at-a.at).slice(0,12);if(!l.length)return null;
  return html`<h3>Limpeza e manutenção</h3>${l.map(q=>html`<div key=${q.id} className="card row nowrap" style=${{padding:12}}><span className="mt-ic"><${Icon} n=${q.type==='manutencao'?'wrench':q.type==='amenities'?'box':q.type==='troca'?'door':'sparkle'} s=${18}/></span><div className="grow"><div className="small b">${REQ_T[q.type]||q.type}</div><div className="tiny muted">${q.summary} · ${ago(q.at)}</div></div><${Pill} map=${REQ_ST} v=${q.status}/></div>`)}`}

/* pedir troca de quarto: avisa a recepção pelo chat e, se algo quebrou, abre chamado na Manutenção */
const TROCA_MOTIVOS=['Algo quebrado no quarto','Ar-condicionado não funciona','Vazamento ou infiltração','Barulho','Cheiro ou limpeza','Quero outra categoria de quarto','Outro motivo'];
function TrocaQuartoModal({stay,onClose}){const {d,me}=useApp();const [motivo,setMotivo]=useState(TROCA_MOTIVOS[0]);const [desc,setDesc]=useState('');const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
  const quebrado=['Algo quebrado no quarto','Ar-condicionado não funciona','Vazamento ou infiltração'].includes(motivo);
  async function enviar(){if(!desc.trim()&&motivo==='Outro motivo')return setErr('Conte o motivo da troca.');setBusy(true);
    try{const txt='Pedido de troca de quarto (quarto '+stay.roomNumber+'): '+motivo+(desc.trim()?' · '+desc.trim():'');const at=Date.now();
      await Store.add('requests',{type:'troca',guestId:me.id,guestName:me.name,reservationId:stay.id,room:stay.roomNumber,summary:motivo+(desc.trim()?' · '+desc.trim():''),priority:'alta',origin:'Hóspede',status:'aberto',at});
      if(quebrado)await Store.add('requests',{type:'manutencao',guestId:me.id,guestName:me.name,reservationId:stay.id,room:stay.roomNumber,summary:'Hóspede pediu troca de quarto: '+motivo+(desc.trim()?' · '+desc.trim():''),priority:'alta',origin:'Hóspede',status:'aberto',at});
      await sendMsg(d,me.id,{guestId:me.id,guestName:me.name,room:stay.roomNumber,unreadStaff:true},{from:'guest',name:me.name,text:txt,at});
      audit(me,'Pediu troca de quarto ('+stay.roomNumber+'): '+motivo);toast('Pedido de troca enviado. A recepção já foi avisada e responde pelo chat.');onClose()}
    catch(e){setErr('Não foi possível enviar. Tente de novo.');setBusy(false)}}
  return html`<${Modal} title="Trocar de quarto" onClose=${onClose}>
    <p className="small muted">A recepção recebe o pedido na hora, verifica um quarto livre da mesma categoria e responde pelo chat. ${quebrado?'A manutenção também recebe o chamado do problema.':''}</p>
    <${Field} label="Por que você precisa trocar?" id="tq-m"><select id="tq-m" value=${motivo} onChange=${e=>setMotivo(e.target.value)}>${TROCA_MOTIVOS.map(m=>html`<option key=${m}>${m}</option>`)}</select><//>
    <${Field} label="Conte um pouco mais" id="tq-d"><textarea id="tq-d" placeholder="Ex.: o ar-condicionado faz barulho e não gela" value=${desc} onChange=${e=>setDesc(e.target.value)}></textarea><//>
    ${err?html`<div className="err" role="alert">${err}</div>`:null}
    <button className="btn btn-gold btn-lg" disabled=${busy} onClick=${enviar}>${busy?'Enviando…':'Pedir troca de quarto'}</button><//>`}

/* seção do site: cardápio de verdade + limpeza, manutenção e troca de quarto */
function PedidosBanner(){const {d,me,go}=useApp();const [aba,setAba]=useState('cardapio');const [cat,setCat]=useState('Todos');const [qtd,setQtd]=useState(4);const [pedir,setPedir]=useState(null);
  const estadia=me&&me.role==='hospede'?(d.reservations||[]).find(r=>r.guestId===me.id&&r.status==='hospedado'):null;
  function pedirPrato(m){if(!(me&&me.role==='hospede')){toast('Entre na sua conta de hóspede para pedir.');ls.set('mare_gtab','pedidos');ls.set('tatuyu_ped_aba','cardapio');go('hospede');window.scrollTo(0,0);return}if(!estadia)return toast('O room service fica liberado depois do check-in.');setPedir(m)}
  const logado=!!(me&&me.role==='hospede');const ir=a=>{ls.set('mare_gtab','pedidos');ls.set('tatuyu_ped_aba',a);go('hospede');window.scrollTo(0,0)};
  const menu=(d.menu||[]).filter(m=>m.available!==false).sort((a,b)=>(a.order||0)-(b.order||0));
  const cats=['Todos'].concat(PED_CAT_ORDEM.filter(c=>menu.some(m=>m.category===c)));const lista=menu.filter(m=>cat==='Todos'||m.category===cat);
  const SERV=[['limpeza','sparkle','Limpeza do quarto','Arrumação, troca de toalhas e roupa de cama, no horário que você escolher.'],['amenities','box','Amenities e itens extras','Toalhas, travesseiro, cobertor, kit de higiene, berço.'],['manutencao','wrench','Algo quebrou','Ar-condicionado, chuveiro, TV, internet, fechadura, lâmpada. Mande até uma foto.'],['troca','door','Trocar de quarto','Se algo quebrou ou o quarto não está bom, peça a troca: a recepção resolve.']];
  return html`<section className="s-in s-sec ped-sec"><div className="row between" style=${{alignItems:'flex-end',marginBottom:16}}><div className="stack" style=${{gap:6}}><span className="eyebrow">Pedidos para o quarto</span><h2>Pedidos</h2>
      <p className="muted small" style=${{maxWidth:'46em'}}>${logado?'Escolha abaixo: o pedido vai direto para o seu quarto e entra na conta da estadia.':'Veja o cardápio e os serviços. Para pedir, entre com a sua conta de hóspede: o pedido vai para o seu quarto e entra na conta da estadia.'}</p></div>
      <div className="row" role="tablist">${[['cardapio','Cardápio do room service','cloche'],['servicos','Limpeza e manutenção','wrench']].map(([k,l,ic])=>html`<button key=${k} role="tab" aria-selected=${aba===k} className="chip" aria-pressed=${aba===k} onClick=${()=>setAba(k)}><${Icon} n=${ic} s=${16}/>${l}</button>`)}</div></div>
    ${aba==='cardapio'?html`<div className="chips" role="group" aria-label="Categorias do cardápio" style=${{marginBottom:14}}>${cats.map(c=>html`<button key=${c} className="chip" aria-pressed=${cat===c} onClick=${()=>{setCat(c);setQtd(4)}}>${c}</button>`)}</div>
      <div className="s-grid">${lista.slice(0,qtd).map((m,k)=>html`<article key=${m.id} className="card s-room ped-prato"><div className="ph" style=${{background:PH[k%4],height:150,position:'relative',overflow:'hidden'}}>${menuImg(m)?html`<img src=${menuImg(m)} alt=${m.name} style=${COVER}/>`:html`<${Icon} n="cloche" s=${32}/>`}<span className="pill" style=${{position:'absolute',left:10,top:10,background:'var(--surface)',color:'var(--fg)'}}>${m.category}</span></div>
        <div className="stack tight" style=${{padding:14,flex:1}}><b style=${{fontSize:16,color:'var(--heading)'}}>${m.name}</b><span className="small muted">${m.desc}</span>
          <div className="row between" style=${{marginTop:'auto',paddingTop:6}}><div><div className="b num" style=${{fontSize:18,color:'var(--heading)'}}>${money(m.price)}</div><div className="tiny muted">chega em ~${(PED_PREPARO[m.category]||30)+10} min</div></div><button className="btn btn-sm btn-gold" onClick=${()=>pedirPrato(m)}>Pedir no quarto</button></div></div></article>`)}</div>
      <div className="row between" style=${{marginTop:14}}><p className="tiny muted">Entrega no quarto das 6h às 23h30. Dá para agendar o horário da entrega.</p>${lista.length>4?html`<button className="btn" onClick=${()=>setQtd(qtd<lista.length?lista.length:4)}>${qtd<lista.length?'Ver mais ('+(lista.length-qtd)+')':'Ver menos'}</button>`:null}</div>`
    :html`<div className="s-grid">${SERV.map(([k,ic,t,sub])=>html`<button key=${k} className="card stack tight ped-site" onClick=${()=>ir('servicos')}><span className="mt-ic"><${Icon} n=${ic} s=${22}/></span><b>${t}</b><span className="small muted">${sub}</span><span className="small b" style=${{color:'var(--heading)',marginTop:'auto'}}>${logado?'Pedir agora →':'Entrar e pedir →'}</span></button>`)}</div>`}
    ${pedir&&estadia?html`<${PedidoModal} inicial=${[{menuId:pedir.id,qty:1}]} stay=${estadia} onClose=${()=>setPedir(null)} onDone=${()=>setPedir(null)}/>`:null}</section>`}

/* ---------- site com o hóspede logado: menu "Olá, nome" e painel da estadia ---------- */
function abrirAreaHospede(go,tab,aba){ls.set('mare_gtab',tab);if(aba)ls.set('tatuyu_ped_aba',aba);go('hospede');window.scrollTo(0,0)}
const AREA_HOSP=[['stay','Minha estadia','key'],['pedidos','Pedidos para o quarto','cloche',null],['chat','Fale com a recepção','chat'],['explore','Clube, passeios e lazer','pin'],['home','Minhas reservas','cal']];
function GuestMenuBtn(){const {me,go,logout}=useApp();const [open,setOpen]=useState(false);const ref=useRef(null);
  useEffect(()=>{if(!open)return;const f=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false)};document.addEventListener('mousedown',f);return()=>document.removeEventListener('mousedown',f)},[open]);
  return html`<div className="g-menu" ref=${ref}><button className="btn btn-sm" aria-expanded=${open} aria-haspopup="menu" onClick=${()=>setOpen(!open)}><span className="avatar xs">${initials(me.name)}</span>Olá, ${(me.name||'').split(' ')[0]}<span aria-hidden="true">▾</span></button>
    ${open?html`<div className="g-menu-pop card" role="menu">${AREA_HOSP.map(([k,l,ic])=>html`<button key=${k} role="menuitem" onClick=${()=>{setOpen(false);abrirAreaHospede(go,k)}}><${Icon} n=${ic} s=${18}/>${l}</button>`)}<div className="divider"></div><button role="menuitem" onClick=${()=>{setOpen(false);logout()}}><${Icon} n="logout" s=${18}/>Sair</button></div>`:null}</div>`}

function MinhaAreaSite(){const {d,me,go}=useApp();const t=todayISO();
  const myRes=(d.reservations||[]).filter(r=>r.guestId===me.id&&r.status!=='cancelada'&&r.status!=='finalizada').sort((a,b)=>a.checkin<b.checkin?-1:1);
  const stay=myRes.find(r=>r.status==='hospedado')||myRes.find(r=>r.status==='confirmada'&&r.checkout>=t);
  const hosp=stay&&stay.status==='hospedado';const ativos=(d.orders||[]).filter(o=>o.guestId===me.id&&o.status!=='entregue'&&o.status!=='cancelado').length;
  const reqs=(d.requests||[]).filter(q=>q.guestId===me.id&&q.status!=='concluido').length;
  const atalhos=hosp?[['stay',null,'key','Chave e estadia'],['pedidos','meus','list','Acompanhar meus pedidos'],['chat',null,'chat','Chat com a recepção'],['explore',null,'pin','Passeios e lazer']]
    :stay?[['stay',null,'key','Check-in digital'],['chat',null,'chat','Falar com a recepção'],['explore',null,'pin','Passeios e lazer']]
    :[['home',null,'cal','Minhas reservas'],['explore',null,'gift','Clube Tatuyu e pontos'],['chat',null,'chat','Falar com a recepção']];
  return html`<section className="s-in s-sec minha-area"><div className="card brand stack" style=${{gap:16}}>
    <div className="row between"><div className="stack tight"><span className="eyebrow" style=${{color:'var(--gold)'}}>Olá, ${(me.name||'').split(' ')[0]}</span>
      <h2 style=${{color:'var(--on-brand)'}}>${hosp?'Sua estadia no quarto '+stay.roomNumber:stay?'Sua próxima estadia':'Bem-vindo de volta'}</h2>
      <span className="small" style=${{color:'var(--on-brand-muted)'}}>${stay?(stay.typeName||'')+' · '+fdate(stay.checkin)+' a '+fdate(stay.checkout)+(stay.code?' · reserva '+stay.code:''):'Você não tem estadia marcada. Escolha as datas acima para reservar.'}</span></div>
      ${ativos||reqs?html`<div className="row">${ativos?html`<span className="pill s-gold">${ativos} pedido(s) a caminho</span>`:null}${reqs?html`<span className="pill s-gold">${reqs} solicitação(ões) em aberto</span>`:null}</div>`:null}</div>
    <div className="minha-area-grid">${atalhos.map(([tab,aba,ic,l],i)=>html`<button key=${i} className="minha-area-btn" onClick=${()=>abrirAreaHospede(go,tab,aba)}><${Icon} n=${ic} s=${22}/><span>${l}</span></button>`)}</div></div></section>`}

/* ---------- regras do hotel (botão na barra fixa do site) ---------- */
function RegraCard({ic,t,s}){return html`<div className="regra"><span className="mt-ic"><${Icon} n=${ic} s=${18}/></span><div className="stack tight" style=${{gap:2}}><b className="small">${t}</b><span className="small muted">${s}</span></div></div>`}
function RegrasPontos(){const B=Object.values(PONTOS_BONUS);const n=v=>v.toLocaleString('pt-BR');
  const ex={diarias:1200,rs:150,passeio:200};const bon=PONTOS_BONUS.checkin[0]+PONTOS_BONUS.passeio[0]+PONTOS_BONUS.avaliacao[0];const tot=ex.diarias+ex.rs+ex.passeio+bon;
  return html`<div className="stack">
    <div className="regras-grid">
      <${RegraCard} ic="key" t="1. Estadia · 1 ponto por real" s=${'Cada real pago nas diárias vira 1 ponto. Os pontos da estadia entram no seu saldo no check-out. Exemplo: 3 noites de R$ 400 = '+n(1200)+' pontos.'}/>
      <${RegraCard} ic="bag" t="2. Compras · 1 ponto por real" s="Room service, passeios, pacotes e transfer pagos em reais dão 1 ponto por real na hora da compra. Consumos lançados pela recepção (frigobar, lavanderia) entram no check-out. Exemplo: um room service de R$ 46 = 46 pontos."/>
      <${RegraCard} ic="star" t="3. Aproveitamento · bônus" s="Você ganha pontos extras por aproveitar o hotel e o app. Cada bônus vale uma vez por estadia (o de passeio vale a cada passeio agendado)."/></div>
    <div className="card stack tight" style=${{background:'var(--surface2)'}}><b className="small">Bônus de aproveitamento</b>${B.map(([pts,l])=>html`<div key=${l} className="line-item small"><span>${l}</span><b className="num" style=${{color:'var(--s-ok)'}}>+${pts}</b></div>`)}</div>
    <div className="card stack tight" style=${{background:'var(--surface2)'}}><b className="small">Exemplo de uma estadia</b>
      <div className="line-item small"><span>3 diárias de R$ 400</span><b className="num">+${n(ex.diarias)}</b></div>
      <div className="line-item small"><span>Room service durante a estadia (R$ 150)</span><b className="num">+${n(ex.rs)}</b></div>
      <div className="line-item small"><span>Passeio ao Encontro das Águas (R$ 200)</span><b className="num">+${n(ex.passeio)}</b></div>
      <div className="line-item small"><span>Bônus: check-in digital, passeio agendado e avaliação</span><b className="num">+${n(bon)}</b></div>
      <div className="divider"></div><div className="line-item b"><span>Total ganho</span><span className="num" style=${{color:'var(--s-ok)'}}>${n(tot)} pontos · vale R$ ${n(Math.floor(tot/100)*5)}</span></div></div>
    <div className="regras-grid">
      <${RegraCard} ic="chart" t="Níveis do Clube Tatuyu" s="Prata: de 0 a 1.999 pontos. Ouro: a partir de 2.000 pontos. Platina: a partir de 7.000 pontos. O nível acompanha o seu saldo."/>
      <${RegraCard} ic="dollar" t="Como usar" s="100 pontos = R$ 5 de desconto na reserva, até 20% do valor. Também dá para pagar passeios inteiros com pontos. Pontos usados saem do saldo na hora."/>
      <${RegraCard} ic="receipt" t="Quando os pontos saem" s="Se você cancelar um pedido do room service, os pontos daquele pedido saem do seu saldo. Compras feitas com pontos não geram pontos novos."/>
      <${RegraCard} ic="list" t="Acompanhe" s="No app, em Explorar, o cartão De onde vêm seus pontos mostra quanto veio de estadia, compras e aproveitamento, com o extrato completo."/></div></div>`}
function RegrasHotel({onClose}){const {d,settings}=useApp();const [aba,setAba]=useState('hotel');const ci=settings.checkinTime||'14:00';const co=settings.checkoutTime||'12:00';const pixPct=settings.pixDiscount!=null?settings.pixDiscount:5;
  const cancel=settings.cancelPolicy||'Cancelamento grátis até 48 h antes da chegada. Depois disso, é cobrada a primeira diária.';
  const HOTEL=[['clock','Check-in e check-out','Check-in a partir das '+ci+' e check-out até as '+co+'. Late check-out sujeito à disponibilidade, pelo chat com a recepção. Documento com foto obrigatório para todos os hóspedes.'],
    ['cal','Cancelamento',cancel],
    ['users','Crianças','Crianças até 12 anos não pagam cama extra no quarto dos pais. Menores de 18 anos só se hospedam com os pais ou com autorização assinada. Na piscina, crianças sempre com um adulto.'],
    ['moon','Silêncio','Horário de silêncio das 22h às 7h nos corredores e quartos. Festas e som alto não são permitidos nos quartos.'],
    ['sparkle','Piscina e lazer','Piscinas das 7h às 22h, com traje de banho. Proibido levar copos de vidro para a área da piscina. Spa e academia com horário marcado pelo app.'],
    ['shield','Segurança','Proibido fumar em todas as áreas fechadas (multa de limpeza de R$ 300). Visitantes só com registro na recepção, até as 22h. Use o cofre do quarto para objetos de valor.'],
    ['bag','Room service e consumos','Room service das 6h às 23h30. Pedidos, frigobar e passeios entram na conta do quarto e são pagos no check-out.'],
    ['gift','Pets','Aceitamos pets de pequeno porte (até 10 kg) com aviso prévio e taxa de R$ 80 por diária. Não é permitido deixá-los sozinhos no quarto.']];
  const pac=(d.pacotes||[]).filter(p=>p.ativo).sort((a,b)=>(a.ordem||0)-(b.ordem||0));const viag=pac.filter(p=>p.tipo==='viagem');const pas=pac.filter(p=>p.tipo==='passeios');
  const PAC=[['send','Aéreo + hotel','Você escolhe a cidade de saída e a data: o pacote cria a reserva no hotel e a agência confirma o voo em até 24 h. Preço por pessoa, conforme a cidade de origem. Transfer aeroporto ↔ hotel incluso'+(viag.length?' ('+viag.map(p=>p.nome.replace(/^Aéreo \+ hotel · /,'')+': '+p.noites+' noites').join(' · ')+')':'')+'.'],
    ['pin','Passeios por dia','Só podem ser incluídos em uma reserva já feita, e a estadia precisa ter o mínimo de noites do roteiro'+(pas.length?' ('+pas.map(p=>p.nome+': '+p.minNoites+'+ noites').join(' · ')+')':'')+'. Os passeios de cada dia entram na sua agenda e o valor vai para a conta do quarto.'],
    ['cal','Cancelamento de pacotes','A hospedagem segue a política de cancelamento do hotel. A passagem aérea segue as regras da companhia aérea. Passeios podem ser remarcados até 24 h antes.'],
    ['users','Quantas pessoas','O valor do pacote é por pessoa. Crianças contam como pessoa nos passeios e na passagem aérea.']];
  const pr=(d.promocoes||[]).filter(p=>p.ativo);
  const PRO=[['tag','Uma promoção por reserva','O site já aplica sozinho a promoção de maior desconto para a sua reserva. Você também pode escolher outra que valha para você.'],
    ['gift','Soma com outros descontos','A promoção soma com cupom de desconto e com o desconto de '+pixPct+'% no Pix.'],
    ['users','Quem tem direito','Vale para quem cumpre a condição na data da reserva (número de adultos e crianças, aniversário durante a estadia ou noite de sexta ou sábado). Na chegada, a recepção pode pedir documento para conferir.'],
    ['cal','Validade','As promoções valem para reservas novas feitas pelo site ou app. Não valem para reservas já feitas.']];
  const PTS=null;
  const PAG=[['dollar','Formas de pagamento','Pix, cartão de crédito ou pagar no hotel. No Pix você tem '+pixPct+'% de desconto na hospedagem.'],
    ['clock','Quando é cobrado','No Pix e no cartão, a hospedagem é paga na hora da reserva. Em "Pagar no hotel", você paga no check-in ou no check-out.'],
    ['receipt','Conta do quarto','Room service, frigobar, passeios e pacotes entram na conta do quarto. Você paga tudo no check-out, em Pix, cartão ou dinheiro.'],
    ['shield','Segurança','O hotel nunca pede senha de cartão nem código por mensagem. Pagamentos só pelo site, pelo app ou na recepção.']];
  const ABAS=[['hotel','Hotel','door',HOTEL],['pacotes','Pacotes','send',PAC],['promocoes','Promoções','tag',PRO],['pontos','Pontos','star',PTS],['pagamento','Pagamento','dollar',PAG]];const cur=ABAS.find(a=>a[0]===aba)||ABAS[0];
  return html`<${Modal} title="Regras do hotel" onClose=${onClose} wide=${true}><p className="small muted">Para que todos aproveitem a estadia, pedimos atenção a estas regras. Dúvidas? Fale com a recepção pelo chat, 24 horas.</p>
    <div className="chips" role="tablist" aria-label="Tipo de regra">${ABAS.map(([k,l,ic])=>html`<button key=${k} role="tab" className="chip" aria-selected=${aba===k} aria-pressed=${aba===k} onClick=${()=>setAba(k)}><${Icon} n=${ic} s=${15}/>${l}</button>`)}</div>
    ${aba==='promocoes'&&pr.length?html`<div className="row" style=${{gap:8}}>${pr.map(p=>html`<span key=${p.id} className="pill s-gold">${p.pct}% · ${p.nome} (${PROMO_REGRA[p.regra]||''})</span>`)}</div>`:null}
    ${aba==='pontos'?html`<${RegrasPontos}/>`:html`<div className="regras-grid">${cur[3].map(([ic,t,s])=>html`<${RegraCard} key=${t} ic=${ic} t=${t} s=${s}/>`)}</div>`}<//>`}
