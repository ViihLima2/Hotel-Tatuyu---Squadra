/* Hotel Tatuyu: módulos extras da Área da equipe.
   Reúne o que existia no painel admhotel (painel do dia, achados e perdidos, hóspedes,
   equipe, contas, gatilhos, perfis) e o que pede o documento Hermes Hospitum
   (KPIs, compras, avaliações, cupons, passeios e transfers, concierge e mensageria).
   Este arquivo é carregado antes do app.js: aqui só há dados e funções. */

/* ---------- departamentos, cargos e permissões ---------- */
const DEPTOS={direcao:'Direção & Executiva',adm:'Administrativo & Financeiro',recepcao:'Recepção & Reservas',aeb:'Alimentos & Bebidas',compras:'Compras & Suprimentos',manutencao:'Manutenção & Engenharia',marketing:'Marketing & Tarifário',governanca:'Governança',concierge:'Concierge, Mensageria & Recreação'};
const CARGOS={direcao:['Diretor(a) geral','Gerente geral'],adm:['Analista financeiro','Auxiliar administrativo','Controller'],recepcao:['Recepcionista','Supervisor(a) de recepção','Agente de reservas'],aeb:['Chef de cozinha','Cozinheiro(a)','Garçom / Garçonete','Barman'],compras:['Comprador(a)','Almoxarife'],manutencao:['Técnico(a) de manutenção','Eletricista','Supervisor(a) de manutenção'],marketing:['Analista de marketing','Revenue manager'],governanca:['Camareira / Camareiro','Governanta','Supervisor(a) de andar'],concierge:['Concierge','Mensageiro(a)','Recreador(a)','Manobrista']};
const REGIMES=['6x1','5x2','12x36','Comercial 5x2'];const TURNOS=['Manhã','Tarde','Noite','Comercial'];
const PERFIS=[['recepcao','Recepção'],['governanca','Governança'],['manutencao','Manutenção'],['rh','RH'],['financeiro','Financeiro'],['gerente','Gerente'],['admin','Adm. da rede']];
const DEPTO_PERFIL={recepcao:'recepcao',governanca:'governanca',manutencao:'manutencao',adm:'financeiro',direcao:'gerente'};
/* v = vê · e = edita · a = abre pedido · p = aprova · - = sem acesso (na ordem de PERFIS) */
/* v = vê · e = edita · p = aprova · - = sem acesso (na ordem de PERFIS) */
const MATRIZ=[['Painel do dia','-vv-vvv'],['Recepção e reservas','e------'],['Quartos e categorias','-vv----'],['Governança','-e-----'],['Achados e perdidos','-e-----'],['Manutenção (chamados, preventiva, áreas)','--e----'],['Recursos humanos','---e---'],['Financeiro','----ev-'],['Contas a pagar e receber','----ep-'],['Compras e suprimentos','----ep-'],['Central de aprovações','-----p-'],['Pacotes e promoções','-----e-'],['Avaliações','-----e-'],['Usuários, perfis, gatilhos, configurações e logs','------e']];
const ACESSO_L={v:'vê',e:'edita',a:'abre',p:'aprova','-':'—'};

/* ---------- dados de exemplo dos módulos novos ---------- */
const _eqD=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const _eqT=(n,h)=>{const x=new Date();x.setDate(x.getDate()+n);x.setHours(h||10,0,0,0);return x.getTime()};
const EXTRA_SEED={
  staff:{st1:{id:'st1',mat:'1001',name:'Ricardo Alves',depto:'direcao',cargo:'Gerente geral',regime:'Comercial 5x2',turno:'Comercial',email:'ricardo.alves@tatuyu.com.br',active:true},
    st2:{id:'st2',mat:'1002',name:'Carla Mendes',depto:'recepcao',cargo:'Supervisor(a) de recepção',regime:'6x1',turno:'Manhã',email:'carla.mendes@tatuyu.com.br',active:true},
    st3:{id:'st3',mat:'1003',name:'Joana Ribeiro',depto:'governanca',cargo:'Governanta',regime:'6x1',turno:'Manhã',email:'joana.ribeiro@tatuyu.com.br',active:true},
    st4:{id:'st4',mat:'1004',name:'Carlos Nunes',depto:'manutencao',cargo:'Técnico(a) de manutenção',regime:'12x36',turno:'Noite',email:'carlos.nunes@tatuyu.com.br',active:true},
    st5:{id:'st5',mat:'1005',name:'Pedro Costa',depto:'aeb',cargo:'Chef de cozinha',regime:'6x1',turno:'Tarde',email:'pedro.costa@tatuyu.com.br',active:true},
    st6:{id:'st6',mat:'1006',name:'Bruno Lopes',depto:'concierge',cargo:'Mensageiro(a)',regime:'12x36',turno:'Noite',email:'bruno.lopes@tatuyu.com.br',active:true},
    st7:{id:'st7',mat:'1007',name:'Fernanda Dias',depto:'adm',cargo:'Analista financeiro',regime:'Comercial 5x2',turno:'Comercial',email:'fernanda.dias@tatuyu.com.br',active:true},
    st8:{id:'st8',mat:'1008',name:'Rita Gomes',depto:'governanca',cargo:'Camareira / Camareiro',regime:'6x1',turno:'Tarde',email:'rita.gomes@tatuyu.com.br',active:true}},
  lostfound:{lf1:{id:'lf1',item:'Carregador de celular',local:'Quarto 204',found:_eqD(-3),tag:'A-3',status:'guardado',by:'Joana Ribeiro'},
    lf2:{id:'lf2',item:'Óculos de sol',local:'Piscina',found:_eqD(-104),tag:'A-2',status:'guardado',by:'Bruno Lopes'},
    lf3:{id:'lf3',item:'Relógio de pulso',local:'Restaurante',found:_eqD(-30),tag:'A-1',status:'devolvido',to:'Ana Souza (documento conferido)',by:'Carla Mendes'}},
  purchases:{pc1:{id:'pc1',cat:'Enxoval & Amenidades',item:'Kit amenities (500 unidades)',supplier:'Higitec Distribuidora',est:3200,status:'aguardando',by:'Joana Ribeiro',at:_eqT(-1)},
    pc2:{id:'pc2',cat:'Alimentos & Bebidas',item:'Café especial em grãos (30 kg)',supplier:'Torrefação Serra',est:2100,status:'aprovado',by:'Pedro Costa',at:_eqT(-4),decidedBy:'Ricardo Alves'},
    pc3:{id:'pc3',cat:'Manutenção Predial',item:'Compressor de ar-condicionado (quarto 306)',supplier:'Frio Total',est:7800,status:'aguardando',by:'Carlos Nunes',at:_eqT(0,8)},
    pc4:{id:'pc4',cat:'TI & Sistemas',item:'Roteador Wi-Fi do 3º andar',supplier:'NetPro',est:1250,status:'entregue',by:'Fernanda Dias',at:_eqT(-10),decidedBy:'Ricardo Alves'}},
  bills:{b1:{id:'b1',type:'pagar',desc:'Lavanderia industrial',party:'LavaBem Serviços',due:_eqD(-2),amount:4800,status:'aberta',approved:true,createdBy:'st7',createdByName:'Fernanda Dias',at:_eqT(-12)},
    b2:{id:'b2',type:'pagar',desc:'Energia elétrica',party:'Distribuidora de energia',due:_eqD(5),amount:6200,status:'aberta',approved:false,createdBy:'st7',createdByName:'Fernanda Dias',at:_eqT(-3)},
    b3:{id:'b3',type:'pagar',desc:'Amenities',party:'Higitec Distribuidora',due:_eqD(12),amount:3200,status:'aberta',approved:false,createdBy:'st7',createdByName:'Fernanda Dias',at:_eqT(-1)},
    b4:{id:'b4',type:'receber',desc:'Hospedagem faturada (outubro)',party:'Alfa Tech Ltda.',due:_eqD(7),amount:5400,status:'aberta',approved:true,createdBy:'st7',createdByName:'Fernanda Dias',at:_eqT(-8)},
    b5:{id:'b5',type:'receber',desc:'Pacote de grupo',party:'Agência Viaje Bem',due:_eqD(-1),amount:2900,status:'aberta',approved:true,createdBy:'st7',createdByName:'Fernanda Dias',at:_eqT(-15)}},
  reviews:{rv1:{id:'rv1',guestName:'Ana Souza',room:304,notes:{limpeza:5,atendimento:5,gastronomia:4,lazer:5,custo:4},comment:'Quarto impecável e equipe muito atenciosa. O café da manhã podia ter mais opções sem glúten.',private:false,at:_eqT(-6)},
    rv2:{id:'rv2',guestName:'Julia Prado',room:201,notes:{limpeza:4,atendimento:5,gastronomia:5,lazer:4,custo:4},comment:'A moqueca do restaurante é a melhor da cidade! Voltaremos.',private:false,at:_eqT(-12),reply:'Obrigado, Julia! Esperamos vocês de volta.',replyBy:'Ricardo Alves'},
    rv3:{id:'rv3',guestName:'Marcos Lima',room:306,notes:{limpeza:3,atendimento:4,gastronomia:3,lazer:4,custo:3},comment:'O ar-condicionado fazia barulho à noite. Sugiro revisar.',private:true,at:_eqT(-2)},
    rv4:{id:'rv4',guestName:'Helena Martins',room:402,notes:{limpeza:5,atendimento:4,gastronomia:4,lazer:5,custo:5},comment:'As crianças amaram a recreação na piscina.',private:false,at:_eqT(-20)}},
  coupons:{cp1:{id:'cp1',code:'VERAO10',kind:'pct',value:10,minNights:2,until:_eqD(60),limit:100,uses:12,active:true,campaign:'Verão'},
    cp2:{id:'cp2',code:'BEMVINDO',kind:'fixo',value:50,minNights:1,until:_eqD(30),limit:50,uses:3,active:true,campaign:'Primeira reserva'},
    cp3:{id:'cp3',code:'FERIADO15',kind:'pct',value:15,minNights:3,until:_eqD(-5),limit:40,uses:40,active:true,campaign:'Feriado'}},
  tours:{to1:{id:'to1',name:'Passeio de barco ao Encontro das Águas',cat:'passeio',price:180,points:1800,duration:'4 h',time:'09:00',active:true},
    to2:{id:'to2',name:'Trilha no MUSA · Museu da Amazônia',cat:'passeio',price:90,points:900,duration:'3 h',time:'05:30',active:true},
    to3:{id:'to3',name:'Transfer aeroporto ↔ hotel',cat:'transfer',price:120,points:1200,duration:'por trecho',time:'conforme o voo',active:true},
    to4:{id:'to4',name:'Teatro Amazonas e centro histórico',cat:'passeio',price:150,points:1500,duration:'5 h',time:'14:00',active:true},
    to5:{id:'to5',name:'Jantar de culinária amazônica',cat:'gastronomia',price:260,points:2600,duration:'2 h',time:'20:00',active:true},
    to6:{id:'to6',name:'Noite de música ao vivo no deck',cat:'evento',price:0,points:0,duration:'3 h',time:'21:00',active:true}},
  tourBookings:{tb1:{id:'tb1',tourId:'to1',tourName:'Passeio de barco ao Encontro das Águas',guestName:'Ana Souza',room:304,date:_eqD(0),time:'09:00',people:2,total:360,status:'confirmado'},
    tb2:{id:'tb2',tourId:'to3',tourName:'Transfer aeroporto ↔ hotel',guestName:'Julia Prado',room:201,date:_eqD(1),time:'14:30',people:2,total:120,status:'confirmado',flight:'G3 1234 · chega 14:05'}},
  concierge:{cg1:{id:'cg1',kind:'bagagem',desc:'Levar 3 malas ao quarto (check-in)',room:304,tag:'B-12',status:'aberto',by:'Recepção',at:_eqT(0,9)},
    cg2:{id:'cg2',kind:'valet',desc:'Trazer o carro placa ABC1D23 à entrada',room:201,status:'andamento',by:'Recepção',at:_eqT(0,10),assignee:'Bruno Lopes'},
    cg3:{id:'cg3',kind:'recreacao',desc:'Monitoria infantil às 15h na piscina (2 crianças)',room:402,status:'aberto',by:'Hóspede',at:_eqT(0,11)},
    cg4:{id:'cg4',kind:'guarda',desc:'Guardar 2 malas até as 18h (late check-out)',room:105,tag:'G-04',status:'concluido',by:'Recepção',at:_eqT(-1,12)}},
  triggers:{tg1:{id:'tg1',order:1,when:'Reserva confirmada',does:'Envia e-mail ou WhatsApp com o comprovante e a política de cancelamento',who:'Hóspede',on:true},
    tg2:{id:'tg2',order:2,when:'Dois dias antes da chegada',does:'Envia lembrete e convite para o check-in digital',who:'Hóspede',on:true},
    tg3:{id:'tg3',order:3,when:'Pagamento não confirmado no prazo',does:'Avisa a recepção para cobrar ou cancelar a reserva',who:'Recepção',on:true},
    tg4:{id:'tg4',order:4,when:'Hóspede não chegou (no-show)',does:'Avisa a recepção e o financeiro para cobrar a primeira diária',who:'Recepção e financeiro',on:true},
    tg5:{id:'tg5',order:5,when:'Check-out feito',does:'Quarto vira “sujo” para a governança e o hóspede recebe a pesquisa de satisfação',who:'Governança e hóspede',on:true},
    tg6:{id:'tg6',order:6,when:'Conta a pagar vencida',does:'Avisa o financeiro e a direção',who:'Financeiro e direção',on:true},
    tg7:{id:'tg7',order:7,when:'Achado passou do prazo de guarda',does:'Avisa a governança para doar ou descartar',who:'Governança',on:true}},
  triggerLog:{tl1:{id:'tl1',at:_eqT(-1,18),title:'Reserva confirmada',text:'Comprovante enviado para Julia Prado.'},tl2:{id:'tl2',at:_eqT(-1,12),title:'Check-out feito',text:'Quarto 101 virou “sujo” e a pesquisa de satisfação foi enviada.'}}
};

/* ---------- perfis de acesso rápido da equipe (os 7 perfis do admhotel) ---------- */
const PERFIL_ORDEM=['recepcao','governanca','manutencao','rh','financeiro','gerente','admin'];
function eqPerfilChave(u){return u.role==='superadmin'?'admin':u.role==='hospede'?'hospede':(u.setor||'gerente')}
function eqPerfilNome(u){const k=eqPerfilChave(u);return k==='admin'?'Administrador da rede':k==='hospede'?u.name:(SETOR_L[k]||ROLE_L[u.role])}
function eqPerfilOrdem(u){const i=PERFIL_ORDEM.indexOf(eqPerfilChave(u));return i<0?99:i}
/* atualiza os dados já salvos no navegador: contas de demonstração dos 7 perfis */
function eqMigrar(b){if((b.__mig||0)>=1){eqMigrar2(b);return}const U=b.users=b.users||{};const now=Date.now();
  if(U.u_carla)Object.assign(U.u_carla,{role:'administrativo',setor:'recepcao',demo:true});
  if(U.u_pedro)U.u_pedro.demo=false;
  if(!U.u_renata)U.u_renata={id:'u_renata',name:'Renata Moraes',email:'renata.moraes@tatuyu.com.br',role:'administrativo',setor:'rh',demo:true,createdAt:now};
  if(!U.u_fabio)U.u_fabio={id:'u_fabio',name:'Fábio Teixeira',email:'fabio.teixeira@tatuyu.com.br',role:'administrativo',setor:'financeiro',demo:true,createdAt:now};
  if(!U.u_marina)U.u_marina={id:'u_marina',name:'Marina Lopes',email:'marina.lopes@tatuyu.com.br',role:'administrativo',setor:'gerente',demo:true,createdAt:now};
  const S=b.staff=b.staff||{};if(!S.st9)S.st9={id:'st9',mat:'1009',name:'Renata Moraes',depto:'adm',cargo:'Auxiliar administrativo',regime:'Comercial 5x2',turno:'Comercial',email:'renata.moraes@tatuyu.com.br',active:true};
  if(!S.st10)S.st10={id:'st10',mat:'1010',name:'Fábio Teixeira',depto:'adm',cargo:'Controller',regime:'Comercial 5x2',turno:'Comercial',email:'fabio.teixeira@tatuyu.com.br',active:true};
  if(!S.st11)S.st11={id:'st11',mat:'1011',name:'Marina Lopes',depto:'direcao',cargo:'Gerente geral',regime:'Comercial 5x2',turno:'Comercial',email:'marina.lopes@tatuyu.com.br',active:true};
  b.__mig=1;eqMigrar2(b)}
function eqMigrar2(b){if((b.__mig2||0)>=1)return;for(const u of Object.values(b.users||{}))if(u&&u.pendingApproval&&!u.blocked)u.pendingApproval=false;b.__mig2=1}

/* ---------- utilidades dos módulos ---------- */
function eqDays(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function eqAvg(n){const v=Object.values(n||{}).map(Number).filter(x=>x>0);return v.length?v.reduce((s,x)=>s+x,0)/v.length:0}
function eqSum(list,f){return r2((list||[]).reduce((s,x)=>s+(+(f?f(x):x.amount)||0),0))}
function EqKpi({lbl,v,sub,tone}){return html`<div className="card kpi"><span className="lbl">${lbl}</span><span className="big" style=${tone?{color:tone}:null}>${v}</span>${sub?html`<span className="tiny muted">${sub}</span>`:null}</div>`}
function EqChips({value,onChange,opts}){return html`<div className="chips">${opts.map(([k,l,n])=>html`<button key=${k} className="chip" aria-pressed=${value===k} onClick=${()=>onChange(k)}>${l}${n!=null?' ('+n+')':''}</button>`)}</div>`}
function eqIsSA(me){return me&&me.role==='superadmin'}
/* quem aprova compras e contas: Super Admin, Gerente e Administrador da rede */
function eqCanApprove(me){return !!me&&(me.role==='superadmin'||(me.role==='administrativo'&&(me.setor==='gerente'||me.setor==='admin_rede')))}
/* telas que cada setor da gestão vê (Gerente e Administrador da rede veem tudo, menos a parte do Super Admin) */
/* cada tipo de conta vê só a sua parte: Recepção = front office; Financeiro = gestão financeira; RH = equipe.
   Operação (governança, manutenção, cozinha, achados) e Marketing e experiência ficam com os setores donos e com Gerente e Administrador da rede. */
const SETOR_PAGES={admin_rede:['painel','usuarios','permissoes','gatilhos','config','auditoria'],gerente:['painel','aprovacoes','financeiro','pacotes','avaliacoes'],governanca:['painel','quartos','governanca','achados'],manutencao:['painel','quartos','manutencao','manut_prev','manut_areas'],cozinha:['painel','cozinha'],concierge:['painel','concierge'],recepcao:['recepcao','reservas'],rh:['rh_ind','equipe','rh_escalas','rh_ponto','rh_ferias','rh_recrut','rh_treino','rh_folha'],financeiro:['painel','financeiro','contas','compras','fin_taxas','fin_impostos','fin_folha']};
/* telas liberadas: Super Admin e Administrador da rede = administração do sistema; demais = telas do setor */
function eqAllow(me){if(!me)return null;if(me.role==='superadmin'||me.setor==='admin_rede')return SETOR_PAGES.admin_rede;return (me.setor&&SETOR_PAGES[me.setor])||null}
function eqPodeVer(me,page){const allow=eqAllow(me);return !allow||allow.includes(page)}
function eqFilterNav(nav,me){const allow=eqAllow(me);if(!allow)return nav;const out=nav.filter(n=>n.length===1||allow.includes(n[0]));return out.filter((n,i,a)=>n.length>1||(a[i+1]&&a[i+1].length>1))}

/* ---------- painel do dia (KPIs da direção + o que pede atenção) ---------- */
function Painel({go}){const {d,me,settings}=useApp();const t=todayISO();const SA=eqIsSA(me);const DIR=SA||(me.role==='administrativo'&&!me.setor)||['gerente','admin_rede','financeiro'].includes(me.setor);
  const rooms=d.rooms||[];const res=d.reservations||[];const tx=d.transactions||[];const rv=d.reviews||[];
  const hosp=res.filter(r=>r.status==='hospedado');const occ=rooms.length?Math.round(hosp.length/rooms.length*100):0;
  const now=new Date();const mk=ym(now);const txm=tx.filter(x=>ym(x.at)===mk);
  const inM=txm.filter(x=>x.type==='in');const outM=txm.filter(x=>x.type==='out');const recM=eqSum(inM);const custoM=eqSum(outM);
  const hospM=eqSum(inM.filter(x=>x.category==='hospedagem'));
  const resM=res.filter(r=>r.status!=='cancelada'&&(r.checkin||'').slice(0,7)===t.slice(0,7));const nightsM=resM.reduce((s,r)=>s+(r.nights||0),0);
  const adr=nightsM?r2(eqSum(resM,r=>r.total)/nightsM):0;const revpar=rooms.length?r2(hospM/(rooms.length*now.getDate())):0;
  const sat=rv.length?rv.reduce((s,x)=>s+eqAvg(x.notes),0)/rv.length:0;
  const caixa=eqSum(tx.filter(x=>x.type==='in'&&iso(new Date(x.at))===t));
  const arrivals=res.filter(r=>r.status==='confirmada'&&r.checkin===t);const departures=hosp.filter(r=>r.checkout===t);
  const dirty=rooms.filter(r=>r.status==='sujo'||r.status==='em_limpeza');const insp=rooms.filter(r=>r.status==='vistoria');const blk=rooms.filter(r=>r.status==='bloqueado');
  const unpaid=res.filter(r=>ACTIVE(r)&&!r.paid);
  const urgent=(d.requests||[]).filter(q=>q.type==='manutencao'&&q.status!=='concluido'&&(q.priority==='alta'||q.priority==='critica'));
  const bills=(d.bills||[]).filter(b=>b.status==='aberta');const late=bills.filter(b=>b.type==='pagar'&&b.due<t);const toApprove=bills.filter(b=>b.type==='pagar'&&!b.approved);
  const pc=(d.purchases||[]).filter(p=>p.status==='aguardando');
  const lfLate=(d.lostfound||[]).filter(x=>x.status==='guardado'&&eqDays(x.found,t)>(settings.lostDays||90));
  const noReply=rv.filter(x=>!x.reply);const cg=(d.concierge||[]).filter(x=>x.status!=='concluido');
  const tb=(d.tourBookings||[]).filter(x=>x.date===t&&x.status==='confirmado');
  const A=[[arrivals.length,'chegada(s) hoje para fazer check-in',arrivals.map(r=>r.guestName).join(', '),'recepcao'],
    [departures.length,'saída(s) hoje para fazer check-out',departures.map(r=>r.guestName+' · quarto '+r.roomNumber).join(', '),'recepcao'],
    [unpaid.length,'reserva(s) aguardando pagamento',unpaid.map(r=>r.code).join(', '),'reservas'],
    [insp.length,'quarto(s) aguardando vistoria',insp.map(r=>r.number).join(', '),'governanca'],
    [dirty.length,'quarto(s) sujos ou em limpeza',dirty.map(r=>r.number).join(', '),'governanca'],
    [urgent.length,'chamado(s) urgente(s) de manutenção',urgent.map(q=>'quarto '+(q.room||'—')).join(', '),'manutencao'],
    [cg.length,'pedido(s) abertos no concierge',cg.map(x=>(x.room?'quarto '+x.room:'')).filter(Boolean).join(', '),'concierge'],
    [tb.length,'passeio(s) e transfer(s) saindo hoje',tb.map(x=>x.time+' '+x.tourName).join(', '),'passeios'],
    [late.length,'conta(s) a pagar atrasada(s)',late.map(b=>b.desc+' '+money(b.amount)).join(', '),'contas'],
    [toApprove.length,'conta(s) aguardando aprovação da direção',toApprove.map(b=>b.desc).join(', '),'contas'],
    [pc.length,'compra(s) aguardando a direção',pc.map(p=>p.item).join(', '),'compras'],
    [(d.ferias||[]).filter(x=>x.status==='pendente').length,'pedido(s) de férias ou afastamento para aprovar','','rh_ferias'],
    [lfLate.length,'achado(s) passou do prazo de guarda',lfLate.map(x=>x.item).join(', '),'achados'],
    [noReply.length,'avaliação(ões) sem resposta',noReply.map(x=>x.guestName).join(', '),'avaliacoes'],
    [(d.preventiva||[]).filter(p=>addDays(p.last,p.every)<t).length,'manutenção(ões) preventiva(s) atrasada(s)',(d.preventiva||[]).filter(p=>addDays(p.last,p.every)<t).map(p=>p.area).join(', '),'manut_prev'],
    [(d.areaStatus||[]).filter(a=>a.interditada).length,'área(s) do hotel interditada(s)',(d.areaStatus||[]).filter(a=>a.interditada).map(a=>a.area).join(', '),'manut_areas'],
    [SA?(d.users||[]).filter(u=>u.resetRequested&&!u.blocked).length:0,'funcionário(s) pediram nova senha',(d.users||[]).filter(u=>u.resetRequested&&!u.blocked).map(u=>u.name).join(', '),'usuarios'],
    [SA?(d.users||[]).filter(u=>u.role!=='hospede'&&u.pendingApproval&&!u.blocked).length:0,'acesso(s) aguardando aprovação',(d.users||[]).filter(u=>u.role!=='hospede'&&u.pendingApproval&&!u.blocked).map(u=>u.name).join(', '),'usuarios']].map(a=>(!eqPodeVer(me,a[3])&&['compras','contas','rh_ferias'].includes(a[3])&&eqPodeVer(me,'aprovacoes'))?[a[0],a[1],a[2],'aprovacoes']:a).filter(a=>a[0]>0&&eqPodeVer(me,a[3]));
  const cats=[['Hospedagem',hospM,'var(--navy-btn)'],['Consumos e A&B',eqSum(inM.filter(x=>x.category==='extras'||x.category==='aeb'))],['Passeios e outros',eqSum(inM.filter(x=>x.category!=='hospedagem'&&x.category!=='extras'&&x.category!=='aeb'))],['Custos operacionais',custoM,'var(--terra)']];
  const maxC=Math.max(1,...cats.map(c=>c[1]));
  const log=(d.triggerLog||[]).slice().sort((a,b)=>b.at-a.at).slice(0,4);
  return html`<div className="stack">
    <div className="row between"><p className="muted small">Hoje é ${new Date().toLocaleDateString('pt-BR')}. Visão do hotel inteiro em tempo real.</p><button className="btn btn-sm btn-navy" onClick=${()=>eqRotina(d,me,settings)}><${Icon} n="clock" s=${16}/>Executar rotina diária</button></div>
    ${DIR?html`<h2>Indicadores da direção</h2>
    <div className="kpis"><${EqKpi} lbl="Taxa de ocupação" v=${occ+'%'} sub=${hosp.length+' de '+rooms.length+' quartos'}/><${EqKpi} lbl="Diária média (ADR)" v=${money(adr)} sub="reservas do mês"/><${EqKpi} lbl="RevPAR" v=${money(revpar)} sub="receita por quarto disponível"/><${EqKpi} lbl="Receita do mês" v=${money(recM)} sub=${'custos: '+money(custoM)}/><${EqKpi} lbl="Satisfação dos hóspedes" v=${rv.length?sat.toFixed(1).replace('.',',')+' / 5':'—'} sub=${rv.length+' avaliações'}/></div>`:null}
    <h2>Operação de hoje</h2>
    <div className="kpis"><${EqKpi} lbl="Chegadas hoje" v=${arrivals.length} sub="check-ins previstos"/><${EqKpi} lbl="Saídas hoje" v=${departures.length} sub="check-outs previstos"/><${EqKpi} lbl="Quartos para limpar" v=${dirty.length} sub="sujos ou em limpeza" tone=${dirty.length?'var(--s-sujo)':null}/><${EqKpi} lbl="Bloqueados" v=${blk.length} sub="manutenção ou interdição"/>${DIR?html`<${EqKpi} lbl="Caixa do dia" v=${money(caixa)} sub="entradas de hoje"/>`:null}</div>
    <div className="split"><section className="card stack wide"><h2>O que pede atenção</h2>
      ${A.length?A.map(([n,lbl,det,pg])=>html`<div key=${lbl} className="row nowrap between" style=${{borderLeft:'3px solid var(--gold)',paddingLeft:12}}><div className="grow"><div className="b">${n} ${lbl}</div>${det?html`<div className="tiny muted" style=${{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>${det}</div>`:null}</div><button className="btn btn-sm" onClick=${()=>go(pg)}>Abrir</button></div>`):html`<div className="empty"><${Icon} n="check" s=${28}/>Tudo em dia por aqui.</div>`}</section>
    <section className="card stack">${DIR?html`<h2>Receitas e custos do mês</h2>
      ${cats.map(([l,v,c])=>html`<div key=${l} className="stack tight"><div className="row between small"><span>${l}</span><b className="num">${money(v)}</b></div><div style=${{height:10,borderRadius:5,background:'var(--surface2)',overflow:'hidden'}}><i style=${{display:'block',height:'100%',width:Math.round(v/maxC*100)+'%',background:c||'var(--gold)'}}></i></div></div>`)}
      <div className="divider"></div>`:null}<h3>Gatilhos automáticos recentes</h3>
      ${log.length?log.map(x=>html`<div key=${x.id} className="small"><b>${x.title}</b><div className="tiny muted">${x.text} · ${fdt(x.at)}</div></div>`):html`<p className="small muted">Nenhum ainda.</p>`}
      ${SA&&html`<button className="link small" style=${{alignSelf:'flex-start'}} onClick=${()=>go('gatilhos')}>Ver todos os gatilhos</button>`}</section></div></div>`}

async function eqRotina(d,me,settings){const t=todayISO();const on=k=>((d.triggers||[]).find(x=>x.id===k)||{}).on;const res=d.reservations||[];const logs=[];
  const soon=res.filter(r=>r.status==='confirmada'&&r.checkin===addDays(t,2));if(on('tg2')&&soon.length)logs.push(['Dois dias antes da chegada','Lembrete e convite de check-in digital enviados para '+soon.map(r=>r.guestName).join(', ')+'.']);
  const unpaid=res.filter(r=>r.status==='confirmada'&&!r.paid);if(on('tg3')&&unpaid.length)logs.push(['Pagamento não confirmado',unpaid.length+' reserva(s) sem pagamento: '+unpaid.map(r=>r.code).join(', ')+'. Recepção avisada.']);
  const ns=res.filter(r=>r.status==='confirmada'&&r.checkin<t);if(on('tg4')&&ns.length)logs.push(['No-show',ns.map(r=>r.guestName+' ('+r.code+')').join(', ')+' não chegou. Recepção e financeiro avisados.']);
  const late=(d.bills||[]).filter(b=>b.status==='aberta'&&b.type==='pagar'&&b.due<t);if(on('tg6')&&late.length)logs.push(['Conta a pagar vencida',late.map(b=>b.desc+' '+money(b.amount)).join(', ')+'. Financeiro e direção avisados.']);
  const lf=(d.lostfound||[]).filter(x=>x.status==='guardado'&&eqDays(x.found,t)>(settings.lostDays||90));if(on('tg7')&&lf.length)logs.push(['Achado fora do prazo',lf.map(x=>x.item).join(', ')+': governança avisada para doar ou descartar.']);
  try{for(const [title,text] of logs)await Store.add('triggerLog',{at:Date.now(),title,text});audit(me,'Executou a rotina diária ('+logs.length+' aviso(s))');toast(logs.length?'Rotina diária executada: '+logs.length+' aviso(s) enviado(s).':'Rotina diária executada: nada pendente hoje.')}catch(e){toast('Não foi possível executar a rotina. Tente de novo.')}}

/* ---------- hóspedes: fichas, preferências VIP e LGPD ---------- */
function Hospedes(){const {d}=useApp();const [q,setQ]=useState('');const [sel,setSel]=useState(null);const res=d.reservations||[];
  const list=(d.users||[]).filter(u=>u.role==='hospede'&&!u.removed).map(u=>{const rs=res.filter(r=>r.guestId===u.id);return Object.assign({},u,{stays:rs.filter(r=>r.status==='finalizada'||r.status==='hospedado').length,spent:eqSum(rs.filter(r=>r.status!=='cancelada'),r=>r.total),now:rs.find(r=>r.status==='hospedado')})})
    .filter(u=>!q||((u.name||'')+' '+(u.email||'')+' '+(u.cpf||'')).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(b.vip?1:0)-(a.vip?1:0)||(a.name||'').localeCompare(b.name||''));
  return html`<div className="stack"><p className="muted small">Fichas com histórico e preferências. Pela LGPD, o hóspede pode pedir para apagar os dados pessoais.</p>
    <input placeholder="Buscar por nome, e-mail ou CPF" value=${q} onChange=${e=>setQ(e.target.value)} style=${{maxWidth:420}}/>
    <div className="card table-wrap"><table><thead><tr><th>Hóspede</th><th>Contato</th><th>Preferências</th><th>Estadias</th><th>Gasto total</th><th>Pontos</th><th></th></tr></thead><tbody>
      ${list.map(u=>html`<tr key=${u.id}><td><div className="b">${u.name} ${u.vip?html`<span className="pill s-gold">VIP</span>`:null}</div>${u.now?html`<span className="tiny muted">Hospedado · quarto ${u.now.roomNumber}</span>`:null}</td><td className="small">${u.email}<br/>${u.phone||'—'}</td><td className="small">${[u.prefs,u.diet&&('Alimentação: '+u.diet)].filter(Boolean).join(' · ')||'—'}</td><td className="num">${u.stays}</td><td className="num">${money(u.spent)}</td><td className="num">${u.points||0}</td><td><button className="btn btn-sm" onClick=${()=>setSel(u.id)}>Ficha</button></td></tr>`)}
    </tbody></table>${!list.length?html`<div className="empty">Nenhum hóspede encontrado.</div>`:null}</div>
    ${sel&&html`<${FichaHospede} id=${sel} onClose=${()=>setSel(null)}/>`}</div>`}
function FichaHospede({id,onClose}){const {d,me}=useApp();const u=(d.users||[]).find(x=>x.id===id)||{};const [f,setF]=useState({prefs:u.prefs||'',diet:u.diet||'',vip:!!u.vip});
  const rs=(d.reservations||[]).filter(r=>r.guestId===id).sort((a,b)=>b.checkin<a.checkin?-1:1);
  async function save(){await safe(Store.update('users',id,f));audit(me,'Atualizou a ficha de '+u.name);toast('Ficha salva.');onClose()}
  async function lgpd(){await safe(Store.update('users',id,{name:'Hóspede removido (LGPD)',email:'removido-'+id+'@lgpd.invalido',cpf:'',phone:'',prefs:'',diet:'',vip:false,removed:true,passwordHash:null}));audit(me,'Apagou os dados pessoais de um hóspede a pedido (LGPD)');toast('Dados pessoais apagados.');onClose()}
  return html`<${Modal} title=${'Ficha · '+(u.name||'')} onClose=${onClose} wide=${true}>
    <div className="kpis"><${EqKpi} lbl="E-mail" v=${html`<span className="small">${u.email}</span>`}/><${EqKpi} lbl="CPF" v=${html`<span className="small">${u.cpf||'—'}</span>`}/><${EqKpi} lbl="Celular" v=${html`<span className="small">${u.phone||'—'}</span>`}/><${EqKpi} lbl="Pontos" v=${u.points||0}/></div>
    <label className="check"><input type="checkbox" checked=${f.vip} onChange=${e=>setF(Object.assign({},f,{vip:e.target.checked}))}/>Hóspede VIP (aparece em destaque para recepção e governança)</label>
    <${Field} label="Preferências de hospedagem" id="fh-p" hint="Ex.: travesseiro firme, andar alto, quarto longe do elevador"><textarea id="fh-p" value=${f.prefs} onChange=${e=>setF(Object.assign({},f,{prefs:e.target.value}))}></textarea><//>
    <${Field} label="Restrições alimentares" id="fh-d"><input id="fh-d" value=${f.diet} onChange=${e=>setF(Object.assign({},f,{diet:e.target.value}))} placeholder="Ex.: sem glúten, vegetariano"/><//>
    <h3>Histórico de estadias</h3>
    ${rs.length?html`<div className="table-wrap"><table><thead><tr><th>Reserva</th><th>Quarto</th><th>Período</th><th>Valor</th><th>Situação</th></tr></thead><tbody>${rs.map(r=>html`<tr key=${r.id}><td>${r.code}</td><td>${r.roomNumber} · ${r.typeName}</td><td>${fdate(r.checkin)} → ${fdate(r.checkout)}</td><td className="num">${money(r.total)}</td><td><${Pill} map=${RES_ST} v=${r.status}/></td></tr>`)}</tbody></table></div>`:html`<p className="small muted">Ainda não tem estadias.</p>`}
    <div className="row between"><${ConfirmBtn} label="Apagar dados pessoais (LGPD)" confirmLabel="Toque de novo: não dá para desfazer" onConfirm=${lgpd}/><button className="btn btn-gold" onClick=${save}>Salvar ficha</button></div><//>`}

/* ---------- achados e perdidos ---------- */
function Achados(){const {d,me,settings}=useApp();const t=todayISO();const lim=settings.lostDays||90;const [f,setF]=useState({item:'',local:''});const [ret,setRet]=useState(null);const [tab,setTab]=useState('todos');
  const all=(d.lostfound||[]).slice().sort((a,b)=>b.found<a.found?-1:1);const st=x=>x.status==='guardado'&&eqDays(x.found,t)>lim?'vencido':x.status;
  const ST={guardado:['Guardado','vist'],vencido:['Prazo vencido','sujo'],devolvido:['Devolvido','ok'],doado:['Doado / descartado','blk']};
  const list=all.filter(x=>tab==='todos'||st(x)===tab);
  async function add(e){e.preventDefault();if(!f.item.trim()||!f.local.trim())return toast('Informe o item e onde ele foi encontrado.');const tag='A-'+(all.length+1);await safe(Store.add('lostfound',{item:f.item.trim(),local:f.local.trim(),found:t,tag,status:'guardado',by:me.name,at:Date.now()}));audit(me,'Registrou achado: '+f.item.trim()+' ('+tag+')');setF({item:'',local:''});toast('Item registrado com a etiqueta '+tag+'.')}
  async function donate(x){await safe(Store.update('lostfound',x.id,{status:'doado',doneAt:Date.now(),doneBy:me.name}));audit(me,'Doou ou descartou o achado '+x.item);toast('Item marcado como doado ou descartado.')}
  return html`<div className="stack"><${PerdidosAvisos}/><h2>Itens encontrados</h2><p className="muted small">Registro com data e local. Guardamos por ${lim} dias e devolvemos só com documento do hóspede.</p>
    <form className="card row" onSubmit=${add} style=${{alignItems:'flex-end'}}><${Field} label="Item" id="lf-i"><input id="lf-i" value=${f.item} onChange=${e=>setF(Object.assign({},f,{item:e.target.value}))} placeholder="Ex.: carregador de celular"/><//><${Field} label="Onde foi encontrado" id="lf-l"><input id="lf-l" value=${f.local} onChange=${e=>setF(Object.assign({},f,{local:e.target.value}))} placeholder="Ex.: quarto 204, piscina"/><//><button className="btn btn-gold">Registrar</button></form>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['todos','Todos',all.length],['guardado','Guardados'],['vencido','Prazo vencido'],['devolvido','Devolvidos'],['doado','Doados']]}/>
    <div className="card table-wrap"><table><thead><tr><th>Item</th><th>Local</th><th>Encontrado em</th><th>Situação</th><th></th></tr></thead><tbody>
      ${list.map(x=>{const s=st(x);return html`<tr key=${x.id}><td><div className="b">${x.item}</div><span className="tiny muted">Etiqueta ${x.tag} · ${x.by||''}</span></td><td>${x.local}</td><td>${fdate(x.found)}</td><td><span className=${'pill s-'+ST[s][1]}>${ST[s][0]}</span>${x.to?html`<div className="tiny muted">Para ${x.to}</div>`:null}</td><td><div className="row">${s==='guardado'||s==='vencido'?html`<button className="btn btn-sm" onClick=${()=>setRet(x)}>Devolver</button>`:null}${s==='vencido'?html`<${ConfirmBtn} label="Doar ou descartar" onConfirm=${()=>donate(x)}/>`:null}</div></td></tr>`})}
    </tbody></table>${!list.length?html`<div className="empty">Nada por aqui.</div>`:null}</div>
    ${ret&&html`<${DevolverAchado} x=${ret} onClose=${()=>setRet(null)}/>`}</div>`}
function DevolverAchado({x,onClose}){const {me}=useApp();const [name,setName]=useState('');const [doc,setDoc]=useState(false);
  async function go(){if(!name.trim())return toast('Informe quem está retirando.');if(!doc)return toast('Confira o documento antes de devolver.');await safe(Store.update('lostfound',x.id,{status:'devolvido',to:name.trim()+' (documento conferido)',doneAt:Date.now(),doneBy:me.name}));audit(me,'Devolveu o achado '+x.item+' para '+name.trim());toast('Item devolvido.');onClose()}
  return html`<${Modal} title=${'Devolver · '+x.item} onClose=${onClose}><${Field} label="Nome de quem está retirando" id="dv-n"><input id="dv-n" value=${name} onChange=${e=>setName(e.target.value)}/><//><label className="check"><input type="checkbox" checked=${doc} onChange=${e=>setDoc(e.target.checked)}/>Conferi o documento com foto do hóspede.</label><button className="btn btn-gold" onClick=${go}>Confirmar devolução</button><//>`}

/* ---------- equipe (RH): colaboradores, departamentos, cargos e escalas ---------- */
function EquipeRH(){const {d,me}=useApp();const [ficha,setFicha]=useState(null);const [tab,setTab]=useState('ativos');const [open,setOpen]=useState(false);const all=(d.staff||[]).slice().sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  const list=all.filter(s=>tab==='todos'||(tab==='ativos'?s.active!==false:s.active===false));
  async function toggle(s){await safe(Store.update('staff',s.id,{active:s.active===false}));audit(me,(s.active===false?'Reativou':'Desligou')+' o colaborador '+s.name);toast(s.active===false?'Colaborador reativado.':'Colaborador desligado.')}
  return html`<div className="stack"><div className="row between"><p className="muted small">Colaboradores por departamento e cargo. Escalas seguem a CLT: até 44 h por semana e 11 h de descanso entre turnos.</p><button className="btn btn-gold btn-sm" onClick=${()=>setOpen(true)}><${Icon} n="plus" s=${16}/>Novo colaborador</button></div>
    <div className="kpis">${Object.entries(DEPTOS).map(([k,l])=>html`<div key=${k} className="card kpi"><span className="lbl">${l}</span><span className="big">${all.filter(s=>s.depto===k&&s.active!==false).length}</span></div>`)}</div>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['ativos','Ativos',all.filter(s=>s.active!==false).length],['desligados','Desligados'],['todos','Todos']]}/>
    <div className="card table-wrap"><table><thead><tr><th>Matrícula</th><th>Nome</th><th>Departamento</th><th>Cargo</th><th>Regime</th><th>Turno</th><th></th></tr></thead><tbody>
      ${list.map(s=>html`<tr key=${s.id}><td className="num">${s.mat}</td><td><div className="b">${s.name}</div><span className="tiny muted">${s.email||''}</span></td><td>${DEPTOS[s.depto]||s.depto}</td><td>${s.cargo}</td><td>${s.regime}</td><td>${s.turno}</td><td><div className="row nowrap"><button className="btn btn-sm btn-gold" onClick=${()=>setFicha(s.id)}>Ficha</button>${s.active===false?html`<${ConfirmBtn} label="Reativar" onConfirm=${()=>toggle(s)}/>`:null}</div></td></tr>`)}
    </tbody></table>${!list.length?html`<div className="empty">Nenhum colaborador.</div>`:null}</div>
    ${open&&html`<${NovoColaborador} n=${all.length} onClose=${()=>setOpen(false)}/>`}${ficha?html`<${FichaColaborador} id=${ficha} onClose=${()=>setFicha(null)}/>`:null}</div>`}
function NovoColaborador({n,onClose}){const {me,settings}=useApp();const [f,setF]=useState({name:'',cpf:'',birth:'',phone:'',email:'',depto:'recepcao',cargo:CARGOS.recepcao[0],regime:'6x1',turno:'Manhã'});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const perfil=DEPTO_PERFIL[f.depto];const pi=PERFIS.findIndex(p=>p[0]===perfil);const perms=pi<0?[]:MATRIZ.map(([m,s])=>[m,s[pi]]).filter(x=>x[1]&&x[1]!=='-');
  const dom=domainOf(settings);const parts=f.name.trim().split(/\s+/).filter(Boolean);const sug=parts.length?staffAddr(slugUser(parts.length>1?parts[0]+'.'+parts[parts.length-1]:parts[0]),dom):'';
  async function save(){if(!f.name.trim())return toast('Informe o nome completo.');if(f.cpf&&!cpfValido(f.cpf))return toast('CPF inválido.');if(f.phone&&!telValido(f.phone))return toast('Celular inválido.');
    const mat=String(1001+n);await safe(Store.add('staff',{mat,name:f.name.trim(),cpf:f.cpf,birth:f.birth,phone:f.phone,email:(f.email||sug).trim().toLowerCase(),depto:f.depto,cargo:f.cargo,regime:f.regime,turno:f.turno,active:true,at:Date.now(),by:me.name}));audit(me,'Cadastrou o colaborador '+f.name.trim()+' ('+DEPTOS[f.depto]+')');toast('Colaborador cadastrado com a matrícula '+mat+'.');onClose()}
  return html`<${Modal} title="Novo colaborador" onClose=${onClose} wide=${true}>
    <h3>Dados pessoais</h3>
    <${Field} label="Nome completo" id="nc-n"><input id="nc-n" value=${f.name} onChange=${set('name')}/><//>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="CPF" id="nc-c"><input id="nc-c" inputMode="numeric" maxLength=${14} placeholder="000.000.000-00" value=${f.cpf} onChange=${e=>setF(Object.assign({},f,{cpf:maskCPF(e.target.value)}))}/><//><${Field} label="Data de nascimento" id="nc-b"><input id="nc-b" type="date" value=${f.birth} onChange=${set('birth')}/><//><${Field} label="Celular" id="nc-t"><input id="nc-t" inputMode="numeric" maxLength=${15} placeholder="(11) 91234-5678" value=${f.phone} onChange=${e=>setF(Object.assign({},f,{phone:maskTel(e.target.value)}))}/><//></div>
    <${Field} label="E-mail corporativo" id="nc-e" hint=${sug?'Sugestão: '+sug:''}><input id="nc-e" value=${f.email} placeholder=${sug||'nome.sobrenome@'+dom} onChange=${set('email')}/><//>
    <h3>Vínculo com o hotel</h3>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Departamento" id="nc-d"><select id="nc-d" value=${f.depto} onChange=${e=>setF(Object.assign({},f,{depto:e.target.value,cargo:CARGOS[e.target.value][0]}))}>${Object.entries(DEPTOS).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//><${Field} label="Cargo" id="nc-g"><select id="nc-g" value=${f.cargo} onChange=${set('cargo')}>${CARGOS[f.depto].map(c=>html`<option key=${c}>${c}</option>`)}</select><//></div>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Regime" id="nc-r"><select id="nc-r" value=${f.regime} onChange=${set('regime')}>${REGIMES.map(c=>html`<option key=${c}>${c}</option>`)}</select><//><${Field} label="Turno" id="nc-u"><select id="nc-u" value=${f.turno} onChange=${set('turno')}>${TURNOS.map(c=>html`<option key=${c}>${c}</option>`)}</select><//></div>
    <div className="note" style=${{flexDirection:'column',gap:6}}><b>O que esse cargo acessa no sistema</b><div className="row" style=${{gap:6}}>${perms.length?perms.map(([m,a])=>html`<span key=${m} className="pill s-vist">${m}: ${ACESSO_L[a]}</span>`):html`<span className="small muted">Esse departamento ainda não tem um perfil próprio de acesso; o Administrador da rede define em Usuários e permissões.</span>`}</div></div>
    <p className="tiny muted">O cadastro de colaborador não cria o login. Para dar acesso ao sistema, o Super Admin cria o usuário em "Usuários e permissões" ou a pessoa entra com a senha da equipe e espera a aprovação.</p>
    <button className="btn btn-gold" onClick=${save}>Cadastrar colaborador</button><//>`}

/* ---------- compras e suprimentos ---------- */
const PC_CATS=['Enxoval & Amenidades','Alimentos & Bebidas','Manutenção Predial','TI & Sistemas'];
const PC_ST={aguardando:['Aguardando direção','limp'],aprovado:['Aprovado','vist'],recusado:['Recusado','sujo'],entregue:['Entregue no almoxarifado','ok']};
function Compras(){const {d,me}=useApp();const SA=eqCanApprove(me);const [f,setF]=useState({cat:PC_CATS[0],item:'',supplier:'',est:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const all=(d.purchases||[]).slice().sort((a,b)=>b.at-a.at);
  async function add(e){e.preventDefault();const v=parseFloat(String(f.est).replace(',','.'));if(!f.item.trim()||!(v>0))return toast('Informe o item e o orçamento estimado.');await safe(Store.add('purchases',{cat:f.cat,item:f.item.trim(),supplier:f.supplier.trim(),est:r2(v),status:'aguardando',by:me.name,byId:me.id,at:Date.now()}));audit(me,'Abriu requisição de compra: '+f.item.trim());setF({cat:f.cat,item:'',supplier:'',est:''});toast('Requisição enviada para a direção.')}
  async function decide(p,ok){await safe(Store.update('purchases',p.id,{status:ok?'aprovado':'recusado',decidedBy:me.name,decidedAt:Date.now()}));
    if(ok)await safe(Store.add('bills',{type:'pagar',desc:'Compra: '+p.item,party:p.supplier||'Fornecedor',due:addDays(todayISO(),15),amount:p.est,status:'aberta',approved:true,createdBy:me.id,createdByName:me.name,at:Date.now(),purchaseId:p.id}));
    audit(me,(ok?'Aprovou':'Recusou')+' a compra '+p.item+' ('+money(p.est)+')');toast(ok?'Compra aprovada. A conta a pagar foi lançada no financeiro.':'Compra recusada.')}
  async function deliver(p){await safe(Store.update('purchases',p.id,{status:'entregue',deliveredAt:Date.now(),deliveredBy:me.name}));audit(me,'Recebeu no almoxarifado: '+p.item);toast('Entrega registrada.')}
  return html`<div className="stack"><p className="muted small">Requisições de reposição por categoria. Toda compra passa pela direção antes de ir para o financeiro.</p>
    <form className="card stack" onSubmit=${add}><h2>Nova requisição</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Categoria" id="pc-c"><select id="pc-c" value=${f.cat} onChange=${set('cat')}>${PC_CATS.map(c=>html`<option key=${c}>${c}</option>`)}</select><//><${Field} label="O que comprar" id="pc-i"><input id="pc-i" value=${f.item} onChange=${set('item')} placeholder="Ex.: toalhas de banho (200 un.)"/><//><${Field} label="Fornecedor" id="pc-s"><input id="pc-s" value=${f.supplier} onChange=${set('supplier')}/><//><${Field} label="Orçamento estimado (R$)" id="pc-v"><input id="pc-v" inputMode="decimal" value=${f.est} onChange=${set('est')}/><//><button className="btn btn-gold">Enviar</button></div></form>
    <div className="board">${Object.entries(PC_ST).map(([k,[l]])=>{const col=all.filter(p=>p.status===k);return html`<div key=${k} className="stack"><div className="col-h"><h3>${l}</h3><span className="pill s-blk">${col.length}</span></div>
      ${col.map(p=>html`<div key=${p.id} className="card ticket"><div className="row between nowrap"><span className="tiny muted">${p.cat}</span><b className="num">${money(p.est)}</b></div><div className="b">${p.item}</div><div className="tiny muted">${p.supplier||'Sem fornecedor'} · pedido por ${p.by} · ${fdt(p.at)}</div>${p.decidedBy?html`<div className="tiny muted">Decisão: ${p.decidedBy}</div>`:null}
        ${k==='aguardando'&&SA?html`<div className="row"><button className="btn btn-sm btn-gold" onClick=${()=>decide(p,true)}>Aprovar</button><${ConfirmBtn} label="Recusar" onConfirm=${()=>decide(p,false)}/></div>`:null}${k==='aguardando'&&!SA?html`<span className="tiny muted">Só a direção ou a gerência aprova.</span>`:null}
        ${k==='aprovado'?html`<button className="btn btn-sm" onClick=${()=>deliver(p)}>Registrar entrega</button>`:null}</div>`)}
      ${!col.length?html`<div className="card empty small">Nenhuma</div>`:null}</div>`})}</div></div>`}

/* ---------- contas a pagar e a receber ---------- */
function Contas(){const {d,me}=useApp();const SA=eqCanApprove(me);const t=todayISO();const [tab,setTab]=useState('pagar');const [f,setF]=useState({type:'pagar',desc:'',party:'',due:addDays(t,7),amount:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const all=(d.bills||[]).slice().sort((a,b)=>a.due<b.due?-1:1);const open=all.filter(b=>b.status==='aberta');
  const aReceber=eqSum(open.filter(b=>b.type==='receber'));const aPagar=eqSum(open.filter(b=>b.type==='pagar'&&b.due<=addDays(t,30)));const atras=open.filter(b=>b.due<t);
  const st=b=>b.status==='paga'?['Paga','ok']:b.status==='recebida'?['Recebida','ok']:b.due<t?['Atrasada','sujo']:b.type==='pagar'&&!b.approved?['Aguardando aprovação','limp']:['Em aberto','vist'];
  const list=all.filter(b=>tab==='todas'||(tab==='atrasadas'?b.status==='aberta'&&b.due<t:b.type===tab));
  async function add(e){e.preventDefault();const v=parseFloat(String(f.amount).replace(',','.'));if(!f.desc.trim()||!(v>0)||!f.due)return toast('Preencha descrição, vencimento e valor.');await safe(Store.add('bills',{type:f.type,desc:f.desc.trim(),party:f.party.trim(),due:f.due,amount:r2(v),status:'aberta',approved:f.type==='receber',createdBy:me.id,createdByName:me.name,at:Date.now()}));audit(me,'Lançou conta a '+f.type+': '+f.desc.trim()+' '+money(v));setF(Object.assign({},f,{desc:'',party:'',amount:''}));toast(f.type==='pagar'?'Conta lançada. Agora a direção precisa aprovar.':'Conta a receber lançada.')}
  async function approve(b){if(b.createdBy===me.id)return toast('Quem lançou a conta não pode aprovar. Peça a outra pessoa da direção.');await safe(Store.update('bills',b.id,{approved:true,approvedBy:me.name,approvedAt:Date.now()}));audit(me,'Aprovou a conta '+b.desc+' '+money(b.amount));toast('Conta aprovada para pagamento.')}
  async function settle(b){const pay=b.type==='pagar';await safe(Store.update('bills',b.id,{status:pay?'paga':'recebida',settledAt:Date.now(),settledBy:me.name}));await safe(Store.add('transactions',{type:pay?'out':'in',amount:b.amount,desc:(pay?'Pagamento: ':'Recebimento: ')+b.desc+(b.party?' · '+b.party:''),category:pay?'fornecedores':'outros',method:'transferencia',at:Date.now()}));audit(me,(pay?'Pagou':'Recebeu')+' a conta '+b.desc+' '+money(b.amount));toast(pay?'Pagamento registrado no caixa.':'Recebimento registrado no caixa.')}
  return html`<div className="stack"><p className="muted small">Quem lança a conta não aprova: o financeiro lança e a direção aprova. Ao pagar ou receber, o valor entra no Financeiro.</p>
    <div className="kpis"><${EqKpi} lbl="A receber" v=${money(aReceber)} sub="títulos em aberto"/><${EqKpi} lbl="A pagar (30 dias)" v=${money(aPagar)} sub="contas em aberto"/><${EqKpi} lbl="Saldo previsto" v=${money(r2(aReceber-aPagar))} sub="em 30 dias"/><${EqKpi} lbl="Atrasadas" v=${atras.length} sub=${money(eqSum(atras))} tone=${atras.length?'var(--s-sujo)':null}/></div>
    <form className="card stack" onSubmit=${add}><h2>Lançar conta</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Tipo" id="ct-t"><select id="ct-t" value=${f.type} onChange=${set('type')}><option value="pagar">A pagar</option><option value="receber">A receber</option></select><//><${Field} label="Descrição" id="ct-d"><input id="ct-d" value=${f.desc} onChange=${set('desc')}/><//><${Field} label=${f.type==='pagar'?'Fornecedor':'Cliente'} id="ct-p"><input id="ct-p" value=${f.party} onChange=${set('party')}/><//><${Field} label="Vencimento" id="ct-v"><input id="ct-v" type="date" value=${f.due} onChange=${set('due')}/><//><${Field} label="Valor (R$)" id="ct-a"><input id="ct-a" inputMode="decimal" value=${f.amount} onChange=${set('amount')}/><//><button className="btn btn-gold">Lançar</button></div></form>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['pagar','A pagar'],['receber','A receber'],['atrasadas','Atrasadas',atras.length],['todas','Todas']]}/>
    <div className="card table-wrap"><table><thead><tr><th>Conta</th><th>Vencimento</th><th>Valor</th><th>Situação</th><th></th></tr></thead><tbody>
      ${list.map(b=>{const s=st(b);return html`<tr key=${b.id}><td><div className="b">${b.desc}</div><span className="tiny muted">${b.party||'—'} · lançada por ${b.createdByName||'—'}${b.approvedBy?' · aprovada por '+b.approvedBy:''}</span></td><td>${fdate(b.due)}</td><td className="num">${money(b.amount)}</td><td><span className=${'pill s-'+s[1]}>${s[0]}</span></td><td><div className="row">
        ${b.status==='aberta'&&b.type==='pagar'&&!b.approved?(SA?html`<button className="btn btn-sm btn-gold" onClick=${()=>approve(b)}>Aprovar</button>`:html`<span className="tiny muted">Aguardando a direção</span>`):null}
        ${b.status==='aberta'&&(b.type==='receber'||b.approved)?html`<${ConfirmBtn} label=${b.type==='pagar'?'Pagar':'Receber'} confirmLabel="Toque de novo para confirmar" onConfirm=${()=>settle(b)}/>`:null}</div></td></tr>`})}
    </tbody></table>${!list.length?html`<div className="empty">Nenhuma conta aqui.</div>`:null}</div></div>`}

/* ---------- avaliações e reputação ---------- */
const AV_CRIT=[['limpeza','Limpeza e conforto'],['atendimento','Atendimento da equipe'],['gastronomia','Gastronomia'],['lazer','Lazer'],['custo','Custo-benefício']];
function Stars({n}){const v=Math.round(n||0);return html`<span aria-label=${(n||0).toFixed(1)+' de 5'} style=${{color:'var(--gold)',letterSpacing:1}}>${'★★★★★'.slice(0,v)}<span style=${{color:'var(--line-strong)'}}>${'★★★★★'.slice(v)}</span></span>`}
function Avaliacoes(){const {d,me}=useApp();const [tab,setTab]=useState('todas');const [rep,setRep]=useState({});const all=(d.reviews||[]).slice().sort((a,b)=>b.at-a.at);
  const avg=k=>all.length?all.reduce((s,r)=>s+(+((r.notes||{})[k])||0),0)/all.length:0;const geral=all.length?all.reduce((s,r)=>s+eqAvg(r.notes),0)/all.length:0;
  const list=all.filter(r=>tab==='todas'||(tab==='sem'?!r.reply:tab==='privadas'?r.private:!r.private));
  async function reply(r){const txt=(rep[r.id]||'').trim();if(!txt)return toast('Escreva a resposta.');await safe(Store.update('reviews',r.id,{reply:txt,replyBy:me.name,replyAt:Date.now()}));audit(me,'Respondeu a avaliação de '+r.guestName);setRep(Object.assign({},rep,{[r.id]:''}));toast('Resposta oficial publicada.')}
  return html`<div className="stack"><p className="muted small">Avaliações deixadas pelos hóspedes depois do check-out, separadas por setor. As públicas aparecem no site; as privadas vão só para a direção.</p>
    <div className="split"><section className="card stack"><span className="small muted">Nota geral</span><span className="big">${all.length?geral.toFixed(1).replace('.',','):'—'} <span className="small muted">/ 5</span></span><${Stars} n=${geral}/><span className="tiny muted">${all.length} avaliações</span></section>
      <section className="card stack wide">${AV_CRIT.map(([k,l])=>html`<div key=${k} className="stack tight"><div className="row between small"><span>${l}</span><b className="num">${avg(k).toFixed(1).replace('.',',')}</b></div><div style=${{height:8,borderRadius:4,background:'var(--surface2)',overflow:'hidden'}}><i style=${{display:'block',height:'100%',width:(avg(k)/5*100)+'%',background:avg(k)>=4?'var(--s-ok)':avg(k)>=3?'var(--gold)':'var(--terra)'}}></i></div></div>`)}</section></div>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['todas','Todas',all.length],['sem','Sem resposta',all.filter(r=>!r.reply).length],['publicas','Públicas'],['privadas','Sugestões privadas']]}/>
    <div className="cards">${list.map(r=>html`<div key=${r.id} className="card stack"><div className="row between nowrap"><div><div className="b">${r.guestName}</div><span className="tiny muted">Quarto ${r.room||'—'} · ${fdt(r.at)}</span></div><span className=${'pill '+(r.private?'s-blk':'s-vist')}>${r.private?'Privada':'Pública'}</span></div>
      <${Stars} n=${eqAvg(r.notes)}/><p className="small">“${r.comment}”</p><div className="row" style=${{gap:6}}>${AV_CRIT.map(([k,l])=>html`<span key=${k} className="tiny muted">${l.split(' ')[0]} ${(r.notes||{})[k]||'—'}</span>`)}</div>
      ${r.reply?html`<div className="note"><${Icon} n="chat" s=${16}/><span><b>Resposta do hotel:</b> ${r.reply}<br/><span className="tiny muted">${r.replyBy}</span></span></div>`:html`<div className="stack tight"><textarea aria-label="Resposta oficial" placeholder="Escreva a resposta oficial do hotel" value=${rep[r.id]||''} onChange=${e=>setRep(Object.assign({},rep,{[r.id]:e.target.value}))}></textarea><button className="btn btn-sm btn-navy" style=${{alignSelf:'flex-start'}} onClick=${()=>reply(r)}>Responder</button></div>`}</div>`)}</div>
    ${!list.length?html`<div className="empty">Nenhuma avaliação aqui.</div>`:null}</div>`}

/* ---------- cupons promocionais ---------- */
function Cupons(){const {d,me}=useApp();const t=todayISO();const [f,setF]=useState({code:'',kind:'pct',value:'',minNights:'1',until:addDays(t,30),limit:'100',campaign:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const all=(d.coupons||[]).slice().sort((a,b)=>a.code.localeCompare(b.code));
  const st=c=>!c.active?['Pausado','blk']:c.until<t?['Expirado','sujo']:c.uses>=c.limit?['Esgotado','limp']:['Ativo','ok'];
  async function add(e){e.preventDefault();const code=f.code.trim().toUpperCase().replace(/\s+/g,'');const v=parseFloat(String(f.value).replace(',','.'));if(!/^[A-Z0-9]{3,20}$/.test(code))return toast('O código precisa ter de 3 a 20 letras ou números, sem espaços.');if(all.some(c=>c.code===code))return toast('Já existe um cupom com esse código.');if(!(v>0)||(f.kind==='pct'&&v>90))return toast(f.kind==='pct'?'Use um desconto de 1% a 90%.':'Informe o valor do desconto.');
    await safe(Store.add('coupons',{code,kind:f.kind,value:r2(v),minNights:Math.max(1,parseInt(f.minNights)||1),until:f.until,limit:Math.max(1,parseInt(f.limit)||1),uses:0,active:true,campaign:f.campaign.trim(),at:Date.now(),by:me.name}));audit(me,'Criou o cupom '+code);setF(Object.assign({},f,{code:'',value:'',campaign:''}));toast('Cupom '+code+' criado.')}
  async function toggle(c){await safe(Store.update('coupons',c.id,{active:!c.active}));audit(me,(c.active?'Pausou':'Reativou')+' o cupom '+c.code);toast(c.active?'Cupom pausado.':'Cupom reativado.')}
  async function del(c){await safe(Store.del('coupons',c.id));audit(me,'Apagou o cupom '+c.code);toast('Cupom apagado.')}
  return html`<div className="stack"><p className="muted small">Códigos de desconto em porcentagem ou valor fixo, com estadia mínima, validade e limite de usos.</p>
    <form className="card stack" onSubmit=${add}><h2>Novo cupom</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Código" id="cu-c"><input id="cu-c" value=${f.code} onChange=${set('code')} placeholder="EX.: VERAO10" style=${{textTransform:'uppercase'}}/><//><${Field} label="Tipo" id="cu-k"><select id="cu-k" value=${f.kind} onChange=${set('kind')}><option value="pct">Porcentagem (%)</option><option value="fixo">Valor fixo (R$)</option></select><//><${Field} label=${f.kind==='pct'?'Desconto (%)':'Desconto (R$)'} id="cu-v"><input id="cu-v" inputMode="decimal" value=${f.value} onChange=${set('value')}/><//></div>
      <div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Estadia mínima (noites)" id="cu-n"><input id="cu-n" type="number" min="1" value=${f.minNights} onChange=${set('minNights')}/><//><${Field} label="Válido até" id="cu-u"><input id="cu-u" type="date" value=${f.until} onChange=${set('until')}/><//><${Field} label="Limite de usos" id="cu-l"><input id="cu-l" type="number" min="1" value=${f.limit} onChange=${set('limit')}/><//><${Field} label="Campanha" id="cu-g"><input id="cu-g" value=${f.campaign} onChange=${set('campaign')} placeholder="Ex.: Instagram"/><//><button className="btn btn-gold">Criar cupom</button></div></form>
    <div className="card table-wrap"><table><thead><tr><th>Código</th><th>Desconto</th><th>Regras</th><th>Usos</th><th>Situação</th><th></th></tr></thead><tbody>
      ${all.map(c=>{const s=st(c);return html`<tr key=${c.id}><td><b className="num">${c.code}</b>${c.campaign?html`<div className="tiny muted">${c.campaign}</div>`:null}</td><td>${c.kind==='pct'?c.value+'%':money(c.value)}</td><td className="small">mín. ${c.minNights} noite${c.minNights>1?'s':''} · até ${fdate(c.until)}</td><td className="num">${c.uses} / ${c.limit}</td><td><span className=${'pill s-'+s[1]}>${s[0]}</span></td><td><div className="row"><button className="btn btn-sm" onClick=${()=>toggle(c)}>${c.active?'Pausar':'Reativar'}</button><${ConfirmBtn} label="Apagar" onConfirm=${()=>del(c)}/></div></td></tr>`})}
    </tbody></table>${!all.length?html`<div className="empty">Nenhum cupom criado.</div>`:null}</div></div>`}

/* ---------- passeios, transfers e eventos ---------- */
const TOUR_CAT={passeio:'Passeio',transfer:'Transfer',gastronomia:'Experiência gastronômica',evento:'Evento do hotel'};
function Passeios(){const {d,me}=useApp();const t=todayISO();const [tab,setTab]=useState('agenda');const [newT,setNewT]=useState(false);const [book,setBook]=useState(false);
  const tours=(d.tours||[]).slice().sort((a,b)=>(a.name||'').localeCompare(b.name||''));const bk=(d.tourBookings||[]).filter(b=>b.status!=='cancelado'&&b.date>=t).sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1);
  async function setSt(b,s){await safe(Store.update('tourBookings',b.id,{status:s}));audit(me,(s==='concluido'?'Concluiu':'Cancelou')+' '+b.tourName+' de '+b.guestName);toast(s==='concluido'?'Marcado como realizado.':'Agendamento cancelado.')}
  async function toggle(x){await safe(Store.update('tours',x.id,{active:!x.active}));toast(x.active?'Tirado do portal do hóspede.':'Voltou para o portal do hóspede.')}
  return html`<div className="stack"><div className="row between"><p className="muted small">Catálogo de experiências e a agenda de saídas. O valor entra na conta do quarto do hóspede.</p><div className="row"><button className="btn btn-sm" onClick=${()=>setNewT(true)}><${Icon} n="plus" s=${16}/>Nova experiência</button><button className="btn btn-sm btn-gold" onClick=${()=>setBook(true)}><${Icon} n="cal" s=${16}/>Agendar para hóspede</button></div></div>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['agenda','Agenda',bk.length],['catalogo','Catálogo',tours.length]]}/>
    ${tab==='agenda'?html`<div className="card table-wrap"><table><thead><tr><th>Quando</th><th>Experiência</th><th>Hóspede</th><th>Pessoas</th><th>Valor</th><th></th></tr></thead><tbody>
      ${bk.map(b=>html`<tr key=${b.id}><td><b>${b.date===t?'Hoje':fdate(b.date)}</b> · ${b.time}</td><td>${b.tourName}${b.flight?html`<div className="tiny muted">Voo ${b.flight}</div>`:null}</td><td>${b.guestName}<div className="tiny muted">Quarto ${b.room||'—'}</div></td><td className="num">${b.people}</td><td className="num">${money(b.total)}</td><td><div className="row">${b.status==='confirmado'?html`<button className="btn btn-sm" onClick=${()=>setSt(b,'concluido')}>Realizado</button><${ConfirmBtn} label="Cancelar" onConfirm=${()=>setSt(b,'cancelado')}/>`:html`<span className="pill s-ok">Realizado</span>`}</div></td></tr>`)}
    </tbody></table>${!bk.length?html`<div className="empty">Nenhuma saída agendada.</div>`:null}</div>`
    :html`<div className="cards">${tours.map(x=>html`<div key=${x.id} className="card stack"><div className="row between nowrap"><span className="pill s-vist">${TOUR_CAT[x.cat]||x.cat}</span>${x.active?null:html`<span className="pill s-blk">Fora do portal</span>`}</div><h3>${x.name}</h3><div className="small muted">${x.duration} · saída ${x.time}</div><div className="row between"><b className="num">${x.price?money(x.price):'Grátis'}</b><span className="small muted num">${x.points?x.points+' pontos':''}</span></div><button className="btn btn-sm" onClick=${()=>toggle(x)}>${x.active?'Tirar do portal':'Mostrar no portal'}</button></div>`)}</div>`}
    ${newT&&html`<${NovaExperiencia} onClose=${()=>setNewT(false)}/>`}${book&&html`<${AgendarExperiencia} onClose=${()=>setBook(false)}/>`}</div>`}
function NovaExperiencia({onClose}){const {me}=useApp();const [f,setF]=useState({name:'',cat:'passeio',price:'',points:'',duration:'',time:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  async function save(){const p=parseFloat(String(f.price).replace(',','.'))||0;if(!f.name.trim())return toast('Informe o nome da experiência.');await safe(Store.add('tours',{name:f.name.trim(),cat:f.cat,price:r2(p),points:parseInt(f.points)||Math.round(p*10),duration:f.duration.trim()||'—',time:f.time.trim()||'a combinar',active:true,at:Date.now(),by:me.name}));audit(me,'Cadastrou a experiência '+f.name.trim());toast('Experiência cadastrada.');onClose()}
  return html`<${Modal} title="Nova experiência" onClose=${onClose}><${Field} label="Nome" id="ne-n"><input id="ne-n" value=${f.name} onChange=${set('name')} placeholder="Ex.: Mergulho com cilindro"/><//><${Field} label="Tipo" id="ne-c"><select id="ne-c" value=${f.cat} onChange=${set('cat')}>${Object.entries(TOUR_CAT).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Preço por pessoa (R$)" id="ne-p"><input id="ne-p" inputMode="decimal" value=${f.price} onChange=${set('price')}/><//><${Field} label="Preço em pontos" id="ne-o" hint="Vazio: 10 pontos por real"><input id="ne-o" type="number" value=${f.points} onChange=${set('points')}/><//></div>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Duração" id="ne-d"><input id="ne-d" value=${f.duration} onChange=${set('duration')} placeholder="Ex.: 3 h"/><//><${Field} label="Horário de saída" id="ne-t"><input id="ne-t" value=${f.time} onChange=${set('time')} placeholder="Ex.: 09:00"/><//></div><button className="btn btn-gold" onClick=${save}>Cadastrar</button><//>`}
function AgendarExperiencia({onClose}){const {d,me}=useApp();const t=todayISO();const stays=(d.reservations||[]).filter(r=>ACTIVE(r)).sort((a,b)=>a.roomNumber-b.roomNumber);const tours=(d.tours||[]).filter(x=>x.active);
  const [f,setF]=useState({res:(stays[0]||{}).id||'',tour:(tours[0]||{}).id||'',date:t,time:(tours[0]||{}).time||'',people:'2',flight:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const ty=tours.find(x=>x.id===f.tour)||{};const ppl=Math.max(1,parseInt(f.people)||1);const total=r2(ty.cat==='transfer'?(ty.price||0):(ty.price||0)*ppl);
  async function save(){const r=stays.find(x=>x.id===f.res);if(!r||!ty.id)return toast('Escolha o hóspede e a experiência.');if(ty.cat!=='transfer'&&!((parseInt(f.people)||0)>=1))return toast('Escolha quantas pessoas vão no passeio.');
    await safe(Store.add('tourBookings',{tourId:ty.id,tourName:ty.name,reservationId:r.id,guestName:r.guestName,room:r.roomNumber,date:f.date,time:f.time||ty.time,people:ppl,total,status:'confirmado',flight:f.flight.trim()||null,at:Date.now(),by:me.name}));
    if(total>0)await safe(Store.add('charges',{reservationId:r.id,amount:total,desc:ty.name+' ('+ppl+' pessoa'+(ppl>1?'s':'')+')',category:'passeios',at:Date.now()}));
    audit(me,'Agendou '+ty.name+' para '+r.guestName+' em '+fdate(f.date));toast('Agendado'+(total>0?' e lançado na conta do quarto '+r.roomNumber:'')+'.');onClose()}
  return html`<${Modal} title="Agendar para hóspede" onClose=${onClose}>${!stays.length?html`<div className="note">Não há hóspedes com reserva ativa.</div>`:null}
    <${Field} label="Hóspede" id="ag-r"><select id="ag-r" value=${f.res} onChange=${set('res')}>${stays.map(r=>html`<option key=${r.id} value=${r.id}>Quarto ${r.roomNumber} · ${r.guestName} (${RES_ST[r.status][0]})</option>`)}</select><//>
    <${Field} label="Experiência" id="ag-t"><select id="ag-t" value=${f.tour} onChange=${e=>{const x=tours.find(y=>y.id===e.target.value)||{};setF(Object.assign({},f,{tour:e.target.value,time:x.time||''}))}}>${tours.map(x=>html`<option key=${x.id} value=${x.id}>${x.name} · ${x.price?money(x.price):'grátis'}</option>`)}</select><//>
    <div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Data" id="ag-d"><input id="ag-d" type="date" min=${t} value=${f.date} onChange=${set('date')}/><//><${Field} label="Horário" id="ag-h"><input id="ag-h" value=${f.time} onChange=${set('time')}/><//><${Field} label="Pessoas" id="ag-p"><input id="ag-p" type="number" min="1" max="20" value=${f.people} onChange=${set('people')}/><//></div>
    ${ty.cat==='transfer'?html`<${Field} label="Voo (companhia, número e horário)" id="ag-v"><input id="ag-v" value=${f.flight} onChange=${set('flight')} placeholder="Ex.: G3 1234 · chega 14:05"/><//>`:null}
    <div className="line-item b"><span>Total</span><span className="num">${money(total)}</span></div><button className="btn btn-gold" onClick=${save} disabled=${!stays.length}>Confirmar agendamento</button><//>`}

/* ---------- concierge, mensageria e recreação ---------- */
const CG_KIND={bagagem:['Bagagem','bag'],guarda:['Guarda-volumes','box'],valet:['Valet / veículo','key'],recreacao:['Recreação','sparkle']};
const CG_ST={aberto:['Aberto','sujo'],andamento:['Em andamento','vist'],concluido:['Concluído','ok']};
function Concierge(){const {d,me}=useApp();const t=todayISO();const [kind,setKind]=useState('todos');const [f,setF]=useState({kind:'bagagem',room:'',desc:'',tag:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const all=(d.concierge||[]).slice().sort((a,b)=>(a.status==='concluido')-(b.status==='concluido')||b.at-a.at);const list=all.filter(x=>kind==='todos'||x.kind===kind).filter(x=>x.status!=='concluido'||(Date.now()-x.at)<864e5*2);
  const today=(d.tourBookings||[]).filter(b=>b.date===t&&b.status==='confirmado').sort((a,b)=>a.time<b.time?-1:1);
  const voos=(d.reservations||[]).filter(r=>ACTIVE(r)&&r.flight&&r.flight.chegada&&r.flight.chegada.slice(0,10)>=t&&r.flight.chegada.slice(0,10)<=addDays(t,1)).sort((a,b)=>a.flight.chegada<b.flight.chegada?-1:1);
  async function add(e){e.preventDefault();if(!f.desc.trim())return toast('Descreva o pedido.');await safe(Store.add('concierge',{kind:f.kind,room:parseInt(f.room)||null,desc:f.desc.trim(),tag:f.tag.trim().toUpperCase()||null,status:'aberto',by:me.name,at:Date.now()}));audit(me,'Abriu pedido de '+CG_KIND[f.kind][0]+': '+f.desc.trim());setF(Object.assign({},f,{room:'',desc:'',tag:''}));toast('Pedido aberto.')}
  async function next(x){const s=x.status==='aberto'?'andamento':'concluido';await safe(Store.update('concierge',x.id,Object.assign({status:s},s==='andamento'?{assignee:me.name}:{doneAt:Date.now()})));toast(s==='andamento'?'Você assumiu o pedido.':'Pedido concluído.')}
  return html`<div className="stack"><p className="muted small">Fila de bagagens, guarda-volumes, valet e recreação, com a agenda de passeios e transfers do dia.</p>
    ${voos.length?html`<section className="card stack"><h2>Chegadas por voo (hoje e amanhã)</h2>${voos.map(r=>html`<div key=${r.id} className="row between"><span><b>${fdate(r.flight.chegada.slice(0,10))} ${r.flight.chegada.slice(11,16)}</b> · ${r.flight.cia} ${r.flight.num}${r.flight.origem?' · de '+r.flight.origem:''}</span><span className="small muted">${r.guestName} · quarto ${r.roomNumber}</span></div>`)}</section>`:null}
    ${today.length?html`<section className="card stack"><h2>Saídas de hoje</h2>${today.map(b=>html`<div key=${b.id} className="row between"><span><b>${b.time}</b> · ${b.tourName}</span><span className="small muted">${b.guestName} · quarto ${b.room}${b.flight?' · voo '+b.flight:''}</span></div>`)}</section>`:null}
    <form className="card stack" onSubmit=${add}><h2>Novo pedido</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Tipo" id="cg-k"><select id="cg-k" value=${f.kind} onChange=${set('kind')}>${Object.entries(CG_KIND).map(([k,[l]])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//><${Field} label="Quarto" id="cg-r"><input id="cg-r" inputMode="numeric" value=${f.room} onChange=${set('room')} placeholder="Ex.: 304"/><//><${Field} label="O que fazer" id="cg-d"><input id="cg-d" value=${f.desc} onChange=${set('desc')} placeholder="Ex.: levar 2 malas ao quarto"/><//>${f.kind==='bagagem'||f.kind==='guarda'?html`<${Field} label="Etiqueta" id="cg-t"><input id="cg-t" value=${f.tag} onChange=${set('tag')} placeholder="Ex.: B-13"/><//>`:null}<button className="btn btn-gold">Abrir pedido</button></div></form>
    <${EqChips} value=${kind} onChange=${setKind} opts=${[['todos','Todos',all.filter(x=>x.status!=='concluido').length]].concat(Object.entries(CG_KIND).map(([k,[l]])=>[k,l,all.filter(x=>x.kind===k&&x.status!=='concluido').length]))}/>
    <div className="cards">${list.map(x=>html`<div key=${x.id} className=${'card ticket'+(x.status==='aberto'?' new':'')}><div className="row between nowrap"><span className="row nowrap small b" style=${{gap:6}}><${Icon} n=${CG_KIND[x.kind][1]} s=${18}/>${CG_KIND[x.kind][0]}</span><span className=${'pill s-'+CG_ST[x.status][1]}>${CG_ST[x.status][0]}</span></div><div>${x.desc}</div><div className="tiny muted">${x.room?'Quarto '+x.room+' · ':''}${x.tag?'Etiqueta '+x.tag+' · ':''}${x.by} · ${ago(x.at)}${x.assignee?' · com '+x.assignee:''}</div>${x.status!=='concluido'?html`<button className="btn btn-sm" onClick=${()=>next(x)}>${x.status==='aberto'?'Assumir':'Concluir'}</button>`:null}</div>`)}</div>
    ${!list.length?html`<div className="empty">Nenhum pedido.</div>`:null}</div>`}

/* ---------- gatilhos automáticos ---------- */
function Gatilhos(){const {d,me,settings}=useApp();const tg=(d.triggers||[]).slice().sort((a,b)=>(a.order||0)-(b.order||0));const log=(d.triggerLog||[]).slice().sort((a,b)=>b.at-a.at).slice(0,30);
  async function toggle(x){await safe(Store.update('triggers',x.id,{on:!x.on}));audit(me,(x.on?'Desligou':'Ligou')+' o gatilho: '+x.when);toast(x.on?'Gatilho desligado.':'Gatilho ligado.')}
  return html`<div className="stack"><div className="row between"><p className="muted small">Quando acontecer isto, o sistema faz aquilo. Os gatilhos de data rodam na rotina diária; os outros disparam na hora.</p><button className="btn btn-sm btn-navy" onClick=${()=>eqRotina(d,me,settings)}><${Icon} n="clock" s=${16}/>Executar rotina diária</button></div>
    <div className="card table-wrap"><table><thead><tr><th>Ligado</th><th>Quando</th><th>O sistema faz</th><th>Quem recebe</th></tr></thead><tbody>${tg.map(x=>html`<tr key=${x.id}><td><input type="checkbox" aria-label=${'Ligar gatilho: '+x.when} checked=${!!x.on} onChange=${()=>toggle(x)}/></td><td className="b">${x.when}</td><td className="small">${x.does}</td><td className="small">${x.who}</td></tr>`)}</tbody></table></div>
    <section className="card stack"><h2>Histórico</h2>${log.length?log.map(x=>html`<div key=${x.id} className="small"><b>${x.title}</b> <span className="tiny muted">· ${fdt(x.at)}</span><div className="muted">${x.text}</div></div>`):html`<p className="small muted">Nenhum disparo ainda.</p>`}</section></div>`}

/* ---------- perfis e permissões ---------- */
function Permissoes(){return html`<div className="stack"><p className="muted small">Cada departamento vê só o que precisa. O registro de auditoria não pode ser editado nem apagado.</p>
  <div className="card table-wrap"><table><thead><tr><th>Módulo</th>${PERFIS.map(([k,l])=>html`<th key=${k}>${l}</th>`)}</tr></thead><tbody>${MATRIZ.map(([m,s])=>html`<tr key=${m}><td className="b">${m}</td>${[...s].map((c,i)=>html`<td key=${i}>${c==='-'?html`<span className="muted">—</span>`:html`<span className=${'pill '+(c==='e'?'s-ok':c==='p'?'s-gold':c==='a'?'s-limp':'s-vist')}>${ACESSO_L[c]}</span>`}</td>`)}</tr>`)}</tbody></table></div>
  <h2>Departamentos e cargos</h2><div className="cards">${Object.entries(DEPTOS).map(([k,l])=>html`<div key=${k} className="card stack tight"><h3>${l}</h3>${CARGOS[k].map(c=>html`<span key=${c} className="small muted">${c}</span>`)}</div>`)}</div></div>`}

/* ---------- portal de acesso da equipe: escolha da área antes do login ---------- */
const PORTAL_AREAS=[
  {slug:'recepcao',icon:'grid',title:'Recepção & Reservas',description:'Check-in, check-out, reservas, hóspedes, concierge e chat com hóspedes.',tag:'Front office',meta:'Painel web'},
  {slug:'governanca',icon:'sparkle',title:'Governança',description:'Quartos sujos, em limpeza e prontos, com checklist e vistoria.',tag:'Em campo',meta:'Celular e tablet'},
  {slug:'manutencao',icon:'wrench',title:'Manutenção & Engenharia',description:'Ordens de serviço por urgência e bloqueio de quartos para reparo.',tag:'Em campo',meta:'Celular e tablet'},
  {slug:'rh',icon:'users',title:'RH',description:'Colaboradores, departamentos, cargos, regimes e turnos de trabalho.',tag:'Pessoas',meta:'Painel web'},
  {slug:'financeiro',icon:'chart',title:'Financeiro',description:'Caixa do dia, contas a pagar e receber, compras e conciliação.',tag:'Gestão',meta:'Painel web'},
  {slug:'gerente',icon:'shield',title:'Gerência',description:'Indicadores do hotel, aprovações de compras e contas, reputação.',tag:'Direção',highlight:true,meta:'Painel web'},
  {slug:'admin',icon:'cog',title:'Administrador da rede',description:'Toda a gestão do hotel: usuários, permissões, gatilhos e configurações.',tag:'Restrito',tagIcon:'lock',highlight:true,meta:'Painel web'}];
const PORTAL_BY=Object.fromEntries(PORTAL_AREAS.map(a=>[a.slug,a]));
function eqAreaDe(u){const k=eqPerfilChave(u);return k==='admin_rede'?'admin':k}
function eqSetorDaArea(a){return a==='admin'?'admin_rede':a}
function eqSuporte(){toast('Suporte da equipe: fale com o Super Admin do hotel ou ligue no ramal 104.')}
function eqOrdenarSetores(list){const a=eqSetorDaArea(ls.get('h4e_area')||'');const i=list.findIndex(x=>x[0]===a);if(i<0)return list.map(x=>x.concat([false]));return [list[i].concat([true])].concat(list.filter((x,j)=>j!==i).map(x=>x.concat([false])))}
function PortalEquipe(){const {settings,go}=useApp();const [help,setHelp]=useState(false);const nome=settings.name||'Tatuyu';
  const pick=slug=>{ls.set('h4e_area',slug);go('equipe/'+slug)};
  return html`<div className="portal">
    <header className="portal-head"><div className="s-in portal-head-in">
      <button className="row nowrap portal-brand" onClick=${()=>go('')} aria-label="Voltar ao site do hotel"><span className="logo sm">T</span><span className="portal-brand-name">${nome}</span><span className="pill portal-env"><i></i>Área da equipe</span></button>
      <div className="row nowrap" style=${{gap:14}}><button className="link small s-hide-sm" onClick=${eqSuporte}>Ajuda e suporte</button><button className="btn btn-sm" onClick=${()=>setHelp(true)}>Primeiro acesso</button><span className="avatar" style=${{background:'var(--brand)',color:'var(--on-brand)'}}><${Icon} n="user" s=${18}/></span></div></div></header>
    <main className="portal-main"><div className="s-in">
      <section className="portal-hero"><div className="portal-glow" aria-hidden="true"></div>
        <span className="portal-eyebrow"><i></i>Portal de gestão do hotel</span>
        <h1>Bem-vindo à Área da equipe</h1>
        <p>Selecione a sua área de atuação para entrar no painel do seu setor.</p>
        <div className="row" style=${{justifyContent:'center',marginTop:18}}><span className="portal-chip"><${Icon} n="door" s=${15}/>Hotel ${nome}</span><span className="portal-chip"><${Icon} n="shield" s=${15}/>Conexão segura</span></div></section>
      <section className="portal-grid">${PORTAL_AREAS.map(a=>html`<button key=${a.slug} className="portal-card" onClick=${()=>pick(a.slug)}>
        <div className="row between nowrap" style=${{marginBottom:16}}><span className="portal-glyph"><${Icon} n=${a.icon} s=${24}/></span><span className=${'portal-tag'+(a.highlight?' hi':'')}>${a.tagIcon?html`<${Icon} n=${a.tagIcon} s=${13}/>`:null}${a.tag}</span></div>
        <h2>${a.title}</h2><p>${a.description}</p>
        <div className="row between nowrap portal-card-foot"><span className="portal-go">Acessar área <${Icon} n="next" s=${16}/></span><span className="tiny muted">${a.meta}</span></div></button>`)}</section>
      <section className="portal-help"><${Icon} n="chat" s=${20}/><p className="small">Dúvidas sobre o seu acesso ou as permissões do seu setor? Fale com o <button className="link" onClick=${eqSuporte}>Super Admin do hotel (ramal 104)</button> ou veja o <button className="link" onClick=${()=>setHelp(true)}>guia do primeiro acesso</button>.</p></section>
    </div></main>
    <footer className="portal-foot"><div className="s-in portal-foot-in"><span className="row nowrap small muted" style=${{gap:8}}><span className="portal-live"><i></i></span>Sistema funcionando</span><span className="tiny muted">© ${new Date().getFullYear()} Hotel ${nome}. Todos os direitos reservados.</span></div></footer>
    ${help&&html`<${Modal} title="Primeiro acesso" onClose=${()=>setHelp(false)}><ol className="stack small" style=${{paddingLeft:18,margin:0}}><li>Escolha a sua área neste portal.</li><li>Entre com o usuário e a senha provisória que o seu gestor passou.</li><li>Crie a sua senha pessoal e confirme o seu setor.</li><li>Pronto: o Super Admin libera o seu acesso e você entra direto no painel do setor.</li></ol><button className="btn btn-gold" onClick=${()=>setHelp(false)}>Entendi</button><//>`}
  </div>`}

/* sem tela "Qual é o seu setor?": o setor é a área escolhida no portal */
function AutoSetor(){const {me}=useApp();const a=ls.get('h4e_area')||'';const s=a?eqSetorDaArea(a):'';const ok=s&&(OPS_SETORES.includes(s)||ADM_SETORES.includes(s));
  useEffect(()=>{if(!ok)return;Store.update('users',me.id,{setor:s,role:roleForSetor(s),pendingSetor:false,pendingApproval:false}).then(()=>audit(me,'Setor definido pela área do portal: '+SETOR_L[s])).catch(()=>toast('Não foi possível salvar o setor. Tente de novo.'))},[]);
  return ok?html`<div className="splash"><div className="logo">T</div><div>Preparando o painel de ${SETOR_L[s]}…</div></div>`:html`<${ChooseSetor}/>`}

/* setores que usam o painel com menu lateral (mesmo sendo de operação) */
const SETOR_COM_MENU=['governanca','manutencao','cozinha','concierge'];
/* o que cada setor pode fazer em cada tela (aparece ao lado do item do menu) */
const NAV_ACESSO={admin_rede:{painel:'vê',usuarios:'edita',permissoes:'edita',gatilhos:'edita',config:'edita',auditoria:'vê'},gerente:{painel:'vê',aprovacoes:'aprova',financeiro:'vê',pacotes:'edita',avaliacoes:'responde'},governanca:{painel:'vê',quartos:'vê',governanca:'edita',achados:'edita'},manutencao:{painel:'vê',quartos:'vê',manutencao:'edita',manut_prev:'edita',manut_areas:'edita'},cozinha:{painel:'vê',cozinha:'edita'},concierge:{painel:'vê',concierge:'edita'},
  recepcao:{recepcao:'edita',reservas:'edita'},rh:{rh_ind:'vê',equipe:'edita',rh_escalas:'edita',rh_ponto:'edita',rh_ferias:'edita',rh_recrut:'edita',rh_treino:'edita',rh_folha:'vê'},financeiro:{painel:'vê',financeiro:'edita',contas:'edita',compras:'edita',fin_taxas:'edita',fin_impostos:'edita',fin_folha:'vê'}};
function eqNavTag(me,page){const k=me&&(me.role==='superadmin'?'admin_rede':me.setor);const m=k&&NAV_ACESSO[k];return m?m[page]||'':''}

/* ---------- quartos e categorias (consulta) ---------- */
function Quartos(){const {d,settings}=useApp();const t=todayISO();const types=(d.roomTypes||[]).slice().sort((a,b)=>(a.order||0)-(b.order||0));const rooms=(d.rooms||[]).slice().sort((a,b)=>a.number-b.number);
  const floors=[...new Set(rooms.map(r=>r.floor||Math.floor(r.number/100)))].sort((a,b)=>a-b);const tyName=id=>(types.find(x=>x.id===id)||{}).name||'—';
  const res=d.reservations||[];const arriving=new Set(res.filter(r=>r.status==='confirmada'&&r.checkin===t).map(r=>r.roomId));
  const cnt=k=>rooms.filter(r=>r.status===k).length;
  return html`<div className="stack"><p className="muted small">Cadastro base do hotel. Para tirar um quarto de operação, ele é bloqueado com motivo, nunca apagado.</p>
    <div className="kpis">${Object.entries(ROOM_ST).map(([k,[l,c]])=>html`<div key=${k} className="card kpi"><span className="lbl"><span className=${'pill s-'+c}>${l}</span></span><span className="big">${cnt(k)}</span></div>`)}</div>
    <section className="card stack"><h2>Categorias</h2><div className="table-wrap"><table><thead><tr><th>Categoria</th><th>Capacidade</th><th>Diária (baixa)</th><th>Diária (alta)</th><th>Comodidades</th><th>Quartos</th></tr></thead><tbody>
      ${types.map(ty=>html`<tr key=${ty.id}><td><b>${ty.name}</b><div className="tiny muted">${ty.size?ty.size+' m² · ':''}${ty.bed||''}</div></td><td>${ty.capacity} pessoa${ty.capacity>1?'s':''}</td><td className="num">${money((ty.prices||{}).baixa)}</td><td className="num">${money((ty.prices||{}).alta)}</td><td className="small">${(ty.amenities||[]).slice(0,5).join(', ')}</td><td className="num">${rooms.filter(r=>r.typeId===ty.id).length}</td></tr>`)}
    </tbody></table></div></section>
    <section className="card stack"><h2>Mapa dos quartos</h2><div className="legend">${Object.entries(ROOM_ST).map(([k,[l,c]])=>html`<span key=${k}><i className=${'s-'+c} style=${{border:k==='limpo'?'1.5px solid var(--s-ok)':'0'}}></i>${l}</span>`)}<span><i style=${{background:'var(--gold)'}}></i>Chega hoje</span></div>
      ${floors.map(f=>html`<div key=${f} className="stack tight"><h3 className="small muted" style=${{textTransform:'uppercase',letterSpacing:'.08em'}}>${f}º andar</h3><div className="room-grid">
        ${rooms.filter(r=>(r.floor||Math.floor(r.number/100))===f).map(r=>{const st=ROOM_ST[r.status]||[r.status,'blk'];return html`<div key=${r.id} className=${'room-tile s-'+st[1]} title=${r.number+' · '+tyName(r.typeId)+' · '+st[0]} style=${arriving.has(r.id)?{boxShadow:'0 0 0 3px var(--gold)'}:null}>${r.number}<small>${st[0]}</small></div>`})}</div></div>`)}</section></div>`}

/* ---------- manutenção do hotel inteiro: quartos, áreas comuns, lazer e infraestrutura ---------- */
const MANUT_AREAS=[['Áreas comuns',['Recepção e lobby','Corredores','Elevadores','Escadas','Estacionamento','Fachada e jardim','Banheiros sociais']],
  ['Lazer',['Piscina','Academia','Spa e sauna','Brinquedoteca (Kids Club)','Playground','Quadra esportiva','Salão de jogos']],
  ['Alimentos e bebidas',['Restaurante','Cozinha','Bar da piscina']],
  ['Infraestrutura',['Casa de máquinas',"Caixa d'água",'Gerador','Ar-condicionado central','Rede elétrica','Wi-Fi e TI','Lavanderia','Portaria e câmeras']]];
const MANUT_CAT=['Elétrica','Hidráulica','Ar-condicionado','Marcenaria e móveis','Pintura e alvenaria','Equipamentos','TI e Wi-Fi','Piscina','Jardinagem','Segurança (extintores, câmeras)'];
const MANUT_URG={baixa:['Baixa','blk',1],media:['Média','limp',2],alta:['Alta','sujo',3],critica:['Crítica','sujo',4]};
const isQuarto=v=>/^\d+$/.test(String(v==null?'':v));
const localNome=v=>isQuarto(v)?'Quarto '+v:(v||'Área comum');
const grupoDe=v=>{if(isQuarto(v))return 'Quartos';const g=MANUT_AREAS.find(([,ls])=>ls.includes(v));return g?g[0]:'Áreas comuns'};
const _pvD=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
EXTRA_SEED.preventiva={
  pv1:{id:'pv1',area:'Piscina',task:'Medir cloro e pH e limpar a superfície',every:1,last:_pvD(-1)},
  pv2:{id:'pv2',area:'Piscina',task:'Limpar o filtro e aspirar o fundo',every:7,last:_pvD(-9)},
  pv3:{id:'pv3',area:'Academia',task:'Revisar esteiras, bicicletas e cabos dos aparelhos',every:7,last:_pvD(-3)},
  pv4:{id:'pv4',area:'Academia',task:'Limpar e lubrificar os aparelhos',every:30,last:_pvD(-12)},
  pv5:{id:'pv5',area:'Brinquedoteca (Kids Club)',task:'Conferir brinquedos quebrados, pontas soltas e peças pequenas',every:7,last:_pvD(-8)},
  pv6:{id:'pv6',area:'Playground',task:'Revisar parafusos, balanços, escorregador e piso de borracha',every:15,last:_pvD(-4)},
  pv7:{id:'pv7',area:'Ar-condicionado central',task:'Limpar os filtros dos aparelhos dos quartos',every:30,last:_pvD(-31)},
  pv8:{id:'pv8',area:'Elevadores',task:'Revisão mensal da empresa contratada',every:30,last:_pvD(-20)},
  pv9:{id:'pv9',area:'Gerador',task:'Teste de funcionamento com carga',every:30,last:_pvD(-15)},
  pv10:{id:'pv10',area:"Caixa d'água",task:'Limpeza e análise da água',every:180,last:_pvD(-100)},
  pv11:{id:'pv11',area:'Portaria e câmeras',task:'Conferir câmeras, alarmes e validade dos extintores',every:30,last:_pvD(-29)},
  pv12:{id:'pv12',area:'Spa e sauna',task:'Revisar resistência e termostato da sauna',every:15,last:_pvD(-6)},
  pv13:{id:'pv13',area:'Fachada e jardim',task:'Poda, irrigação e iluminação externa',every:7,last:_pvD(-2)},
  pv14:{id:'pv14',area:'Rede elétrica',task:'Revisar os quadros de energia',every:90,last:_pvD(-40)},
  pv15:{id:'pv15',area:'Quadra esportiva',task:'Conferir redes, piso e iluminação',every:30,last:_pvD(-10)}};
EXTRA_SEED.areaStatus={piscina:{id:'piscina',area:'Piscina',interditada:false},sauna:{id:'sauna',area:'Spa e sauna',interditada:true,motivo:'Resistência da sauna queimada',desde:_pvD(-1)}};
const areaId=a=>String(a).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function ManutencaoHub(){const {d}=useApp();const t=todayISO();const [tab,setTab]=useState('chamados');
  const abertos=(d.requests||[]).filter(q=>q.type==='manutencao'&&q.status!=='concluido').length;
  const atras=(d.preventiva||[]).filter(p=>addDays(p.last,p.every)<t).length;
  const inter=(d.areaStatus||[]).filter(a=>a.interditada).length;
  return html`<div className="stack"><p className="muted small">Manutenção do hotel inteiro: quartos, áreas comuns, lazer (piscina, academia, brinquedoteca) e infraestrutura.</p>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['chamados','Chamados',abertos],['preventiva','Preventiva'+(atras?' · '+atras+' atrasada'+(atras>1?'s':''):''),null],['areas','Áreas do hotel'+(inter?' · '+inter+' interditada'+(inter>1?'s':''):''),null]]}/>
    ${tab==='chamados'?html`<${ChamadosManut}/>`:tab==='preventiva'?html`<${PreventivaManut}/>`:html`<${AreasHotel} go=${setTab}/>`}</div>`}

function ChamadosManut(){const {d,me}=useApp();const t=todayISO();const [tab,setTab]=useState('aberto');const [grp,setGrp]=useState('todos');const [showNew,setShowNew]=useState(false);const [fim,setFim]=useState(null);
  const all=(d.requests||[]).filter(q=>q.type==='manutencao');const techs=(d.staff||[]).filter(s=>s.depto==='manutencao'&&s.active!==false);
  const urg=q=>MANUT_URG[q.priority]||MANUT_URG.media;
  const list=all.filter(q=>q.status===tab&&(grp==='todos'||grupoDe(q.room)===grp)).sort((a,b)=>tab==='concluido'?(b.doneAt||0)-(a.doneAt||0):(urg(b)[2]-urg(a)[2])||a.at-b.at).slice(0,tab==='concluido'?40:300);
  async function assumir(q,tec){await safe(Store.update('requests',q.id,{status:'andamento',startedAt:Date.now(),by:tec||me.name}));audit(me,'Chamado de manutenção ('+localNome(q.room)+') em andamento com '+(tec||me.name))}
  const grupos=['Quartos'].concat(MANUT_AREAS.map(g=>g[0]));const icone=v=>{const g=grupoDe(v);return g==='Quartos'?'door':g==='Lazer'?'sparkle':g==='Alimentos e bebidas'?'cloche':g==='Infraestrutura'?'cog':'home'};
  const cor={baixa:'var(--line-strong)',media:'var(--gold)',alta:'var(--terra)',critica:'var(--s-sujo)'};
  const hoje=all.filter(q=>q.status==='concluido'&&q.doneAt&&iso(new Date(q.doneAt))===t).length;const graves=all.filter(q=>q.status!=='concluido'&&(q.priority==='alta'||q.priority==='critica')).length;
  return html`<div className="stack">
    <div className="kpis"><${EqKpi} lbl="Abertos" v=${all.filter(q=>q.status==='aberto').length} sub="esperando técnico"/><${EqKpi} lbl="Em andamento" v=${all.filter(q=>q.status==='andamento').length} sub="sendo consertados"/><${EqKpi} lbl="Urgentes" v=${graves} sub="alta ou crítica" tone=${graves?'var(--s-sujo)':null}/><${EqKpi} lbl="Concluídos hoje" v=${hoje} sub="consertos finalizados"/></div>
    <div className="card mt-bar"><div className="chips" role="group" aria-label="Situação">${['aberto','andamento','concluido'].map(s=>html`<button key=${s} className="chip" aria-pressed=${tab===s} onClick=${()=>setTab(s)}>${REQ_ST[s][0]} · ${all.filter(q=>q.status===s).length}</button>`)}</div>
      <label className="mt-local"><span className="small muted">Local</span><select value=${grp} onChange=${e=>setGrp(e.target.value)}><option value="todos">Todos os locais</option>${grupos.map(g=>html`<option key=${g} value=${g}>${g} (${all.filter(q=>q.status===tab&&grupoDe(q.room)===g).length})</option>`)}</select></label>
      <button className="btn btn-gold" onClick=${()=>setShowNew(true)}><${Icon} n="plus"/>Novo chamado</button></div>
    ${!list.length?html`<div className="card empty"><${Icon} n="wrench" s=${28}/>Nenhum chamado ${REQ_ST[tab][0].toLowerCase()}${grp==='todos'?'':' em '+grp.toLowerCase()}.</div>`:null}
    <div className="cards">${list.map(q=>{const u=urg(q);return html`<article key=${q.id} className="card mt-card" style=${{borderLeftColor:cor[q.priority]||cor.media}}>
      <header className="row between nowrap"><span className="row nowrap" style=${{gap:10}}><span className="mt-ic"><${Icon} n=${icone(q.room)} s=${18}/></span><span className="stack tight" style=${{gap:0}}><b>${localNome(q.room)}</b><span className="tiny muted">${grupoDe(q.room)}${q.cat?' · '+q.cat:''}</span></span></span><span className=${'pill s-'+u[1]}>${u[0]}</span></header>
      ${q.photo?html`<img className="thumb" src=${q.photo} alt=${'Foto do problema: '+localNome(q.room)}/>`:null}
      <p className="small" style=${{color:'var(--fg2)'}}>${q.summary}</p>
      ${q.blocked&&q.status!=='concluido'?html`<span className="pill s-sujo" style=${{alignSelf:'flex-start'}}>Quarto bloqueado até o conserto</span>`:null}
      ${q.diag?html`<div className="note small"><${Icon} n="check" s=${16}/><span><b>Feito:</b> ${q.diag}${q.cost?' · peças '+money(q.cost):''}</span></div>`:null}
      <footer className="mt-foot"><span className="tiny muted">${q.origin||'Hóspede'}${q.guestName?' · '+q.guestName:''} · ${ago(q.at)}${q.by&&q.status!=='aberto'?html`<br/>Técnico: <b>${q.by}</b>`:''}</span>
        <div className="row nowrap" style=${{gap:8}}>${q.status==='aberto'?(techs.length?html`<select aria-label="Técnico responsável" className="mt-sel" onChange=${e=>e.target.value&&assumir(q,e.target.value)}><option value="">Assumir…</option>${techs.map(s=>html`<option key=${s.id} value=${s.name}>${s.name}</option>`)}<option value=${me.name}>Eu</option></select>`:html`<button className="btn btn-sm btn-navy" onClick=${()=>assumir(q)}>Assumir</button>`):null}
          ${q.status!=='concluido'?html`<button className="btn btn-sm btn-gold" onClick=${()=>setFim(q)}>Concluir</button>`:html`<span className="pill s-ok">Concluído ${ago(q.doneAt)}</span>`}</div></footer></article>`})}</div>
    ${showNew?html`<${NovoChamado} onClose=${()=>setShowNew(false)}/>`:null}${fim?html`<${ConcluirChamado} q=${fim} onClose=${()=>setFim(null)}/>`:null}</div>`}

function NovoChamado({onClose,local}){const {d,me}=useApp();const rooms=(d.rooms||[]).slice().sort((a,b)=>a.number-b.number);
  const [f,setF]=useState({room:local||(rooms[0]?String(rooms[0].number):'Recepção e lobby'),cat:MANUT_CAT[0],desc:'',priority:'media',block:false});const [photo,setPhoto]=useState(null);const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const quarto=isQuarto(f.room);
  async function save(){if(!f.desc.trim())return toast('Descreva o problema.');const block=quarto&&(f.block||f.priority==='critica');
    const id=await safe(Store.add('requests',{type:'manutencao',room:f.room,cat:f.cat,summary:f.desc.trim(),priority:f.priority,photo,blocked:block,origin:(me.setor&&SETOR_L[me.setor]?SETOR_L[me.setor]:ROLE_L[me.role])+' · '+me.name,status:'aberto',at:Date.now()}));
    if(block){const r=rooms.find(x=>String(x.number)===String(f.room));if(r)await safe(Store.update('rooms',r.id,{status:'bloqueado',statusAt:Date.now(),blockedBy:id,blockReason:f.desc.trim()}))}
    audit(me,'Abriu chamado de manutenção: '+localNome(f.room)+(block?' (quarto bloqueado)':''));toast(block?'Chamado aberto e quarto bloqueado até o conserto.':'Chamado aberto.');onClose()}
  return html`<${Modal} title="Novo chamado de manutenção" onClose=${onClose}>
    <${Field} label="Local" id="nc2-r"><select id="nc2-r" value=${f.room} onChange=${set('room')}><optgroup label="Quartos">${rooms.map(r=>html`<option key=${r.id} value=${String(r.number)}>Quarto ${r.number} · ${r.typeName||''}</option>`)}</optgroup>${MANUT_AREAS.map(([g,ls])=>html`<optgroup key=${g} label=${g}>${ls.map(a=>html`<option key=${a} value=${a}>${a}</option>`)}</optgroup>`)}</select><//>
    <${Field} label="Tipo de serviço" id="nc2-c"><select id="nc2-c" value=${f.cat} onChange=${set('cat')}>${MANUT_CAT.map(c=>html`<option key=${c}>${c}</option>`)}</select><//>
    <${Field} label="O que aconteceu" id="nc2-d"><textarea id="nc2-d" value=${f.desc} onChange=${set('desc')} placeholder="Ex.: esteira da academia parou de funcionar"></textarea><//>
    <${Field} label="Urgência" id="nc2-p" hint=${f.priority==='critica'?'Crítica: risco para hóspedes ou parada total. Quarto é bloqueado automaticamente.':''}><select id="nc2-p" value=${f.priority} onChange=${set('priority')}>${Object.entries(MANUT_URG).map(([k,[l]])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//>
    ${quarto?html`<label className="check"><input type="checkbox" checked=${f.block||f.priority==='critica'} disabled=${f.priority==='critica'} onChange=${set('block')}/>Bloquear o quarto até o conserto (sai da venda)</label>`:null}
    <${Field} label="Foto (opcional)" id="nc2-f"><input id="nc2-f" type="file" accept="image/*" onChange=${async e=>{const fl=e.target.files&&e.target.files[0];if(fl)setPhoto(await shrinkImage(fl,640))}}/><//>${photo?html`<img className="thumb" src=${photo} alt="Prévia da foto"/>`:null}
    <button className="btn btn-gold btn-lg" onClick=${save}>Abrir chamado</button><//>`}

function ConcluirChamado({q,onClose}){const {d,me}=useApp();const [diag,setDiag]=useState('');const [cost,setCost]=useState('');
  async function save(){if(!diag.trim())return toast('Escreva o que foi feito.');const c=parseFloat(String(cost).replace(',','.'))||0;
    await safe(Store.update('requests',q.id,{status:'concluido',doneAt:Date.now(),by:q.by||me.name,diag:diag.trim(),cost:c||null}));
    const r=(d.rooms||[]).find(x=>x.blockedBy===q.id||(q.blocked&&String(x.number)===String(q.room)&&x.status==='bloqueado'));
    if(r)await safe(Store.update('rooms',r.id,{status:'sujo',statusAt:Date.now(),blockedBy:null,blockReason:null,checklist:[false,false,false,false]}));
    audit(me,'Concluiu chamado de manutenção: '+localNome(q.room)+(r?' (quarto liberado para a governança)':''));toast(r?'Chamado concluído. O quarto voltou como "sujo" para a governança limpar.':'Chamado concluído.');onClose()}
  return html`<${Modal} title=${'Concluir · '+localNome(q.room)} onClose=${onClose}><p className="small muted">${q.summary}</p>
    <${Field} label="Diagnóstico e o que foi feito" id="cc-d"><textarea id="cc-d" value=${diag} onChange=${e=>setDiag(e.target.value)} placeholder="Ex.: troquei o capacitor do ar-condicionado"></textarea><//>
    <${Field} label="Custo de peças (R$, opcional)" id="cc-c"><input id="cc-c" inputMode="decimal" value=${cost} onChange=${e=>setCost(e.target.value)}/><//>
    ${q.blocked?html`<div className="note small"><${Icon} n="door" s=${16}/><span>Ao concluir, o quarto ${q.room} sai do bloqueio e volta como "sujo" para a governança.</span></div>`:null}
    <button className="btn btn-gold" onClick=${save}>Concluir chamado</button><//>`}

function PreventivaManut(){const {d,me}=useApp();const t=todayISO();const [f,setF]=useState({area:'Piscina',task:'',every:'30'});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const list=(d.preventiva||[]).map(p=>Object.assign({},p,{next:addDays(p.last,p.every)})).sort((a,b)=>a.next<b.next?-1:1);
  const st=p=>p.next<t?['Atrasada','sujo']:p.next===t?['Vence hoje','limp']:['Em dia','ok'];
  const freq=n=>n===1?'Todo dia':n===7?'Toda semana':n===15?'A cada 15 dias':n===30?'Todo mês':n===90?'A cada 3 meses':n===180?'A cada 6 meses':n===365?'Todo ano':'A cada '+n+' dias';
  async function feita(p){await safe(Store.update('preventiva',p.id,{last:t,doneBy:me.name}));audit(me,'Manutenção preventiva feita: '+p.area+' · '+p.task);toast('Marcada como feita. Próxima: '+fdate(addDays(t,p.every))+'.')}
  async function add(e){e.preventDefault();const n=Math.max(1,parseInt(f.every)||30);if(!f.task.trim())return toast('Descreva a tarefa.');await safe(Store.add('preventiva',{area:f.area,task:f.task.trim(),every:n,last:t}));audit(me,'Criou manutenção preventiva: '+f.area+' · '+f.task.trim());setF(Object.assign({},f,{task:''}));toast('Tarefa preventiva criada.')}
  return html`<div className="stack"><p className="muted small">Tarefas que se repetem para evitar quebras: piscina, academia, brinquedos, ar-condicionado, elevadores, gerador e mais.</p>
    <div className="kpis"><${EqKpi} lbl="Atrasadas" v=${list.filter(p=>p.next<t).length} tone=${list.some(p=>p.next<t)?'var(--s-sujo)':null}/><${EqKpi} lbl="Vencem hoje" v=${list.filter(p=>p.next===t).length}/><${EqKpi} lbl="Em dia" v=${list.filter(p=>p.next>t).length}/></div>
    <div className="card table-wrap"><table><thead><tr><th>Local</th><th>Tarefa</th><th>Frequência</th><th>Última vez</th><th>Próxima</th><th>Situação</th><th></th></tr></thead><tbody>
      ${list.map(p=>{const s=st(p);return html`<tr key=${p.id}><td><b>${p.area}</b><div className="tiny muted">${grupoDe(p.area)}</div></td><td className="small">${p.task}</td><td className="small">${freq(p.every)}</td><td>${fdate(p.last)}</td><td>${fdate(p.next)}</td><td><span className=${'pill s-'+s[1]}>${s[0]}</span></td><td><button className="btn btn-sm" onClick=${()=>feita(p)}>Marcar como feita</button></td></tr>`})}
    </tbody></table></div>
    <form className="card stack" onSubmit=${add}><h2>Nova tarefa preventiva</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Local" id="pv-a"><select id="pv-a" value=${f.area} onChange=${set('area')}>${MANUT_AREAS.map(([g,ls])=>html`<optgroup key=${g} label=${g}>${ls.map(a=>html`<option key=${a}>${a}</option>`)}</optgroup>`)}<option>Todos os quartos</option></select><//><${Field} label="Tarefa" id="pv-t"><input id="pv-t" value=${f.task} onChange=${set('task')} placeholder="Ex.: trocar lâmpadas queimadas"/><//><${Field} label="Repetir a cada (dias)" id="pv-e"><input id="pv-e" type="number" min="1" value=${f.every} onChange=${set('every')}/><//><button className="btn btn-gold">Criar</button></div></form></div>`}

function AreasHotel({go}){const {d,me}=useApp();const [novo,setNovo]=useState(null);const [motivo,setMotivo]=useState({});
  const reqs=(d.requests||[]).filter(q=>q.type==='manutencao'&&q.status!=='concluido');const stx=a=>(d.areaStatus||[]).find(x=>x.id===areaId(a))||{};
  async function interditar(a,on){const m=(motivo[a]||'').trim();if(on&&!m)return toast('Escreva o motivo da interdição.');await safe(Store.set('areaStatus',areaId(a),{area:a,interditada:on,motivo:on?m:null,desde:on?todayISO():null,by:me.name}));audit(me,(on?'Interditou ':'Liberou ')+a+(on?': '+m:''));toast(on?a+' interditada.':a+' liberada para uso.')}
  return html`<div className="stack"><p className="muted small">Situação de cada área do hotel. Interdite uma área (ex.: piscina) enquanto ela não pode ser usada pelos hóspedes.</p>
    ${MANUT_AREAS.map(([g,ls])=>html`<section key=${g} className="stack"><h2>${g}</h2><div className="cards">${ls.map(a=>{const s=stx(a);const n=reqs.filter(q=>q.room===a).length;const sit=s.interditada?['Interditada','sujo']:n?['Em manutenção','limp']:['Funcionando','ok'];
      return html`<div key=${a} className="card stack tight"><div className="row between nowrap"><b>${a}</b><span className=${'pill s-'+sit[1]}>${sit[0]}</span></div>
        ${s.interditada?html`<span className="small muted">${s.motivo||''}${s.desde?' · desde '+fdate(s.desde):''}</span>`:null}
        <span className="tiny muted">${n?n+' chamado(s) aberto(s)':'Nenhum chamado aberto'}</span>
        <div className="row">${s.interditada?html`<button className="btn btn-sm" onClick=${()=>interditar(a,false)}>Liberar</button>`:html`<input aria-label=${'Motivo para interditar '+a} placeholder="Motivo para interditar" style=${{height:36,flex:'1 1 120px'}} value=${motivo[a]||''} onChange=${e=>setMotivo(Object.assign({},motivo,{[a]:e.target.value}))}/><button className="btn btn-sm" onClick=${()=>interditar(a,true)}>Interditar</button>`}<button className="btn btn-sm btn-gold" onClick=${()=>setNovo(a)}>Abrir chamado</button></div></div>`})}</div></section>`)}
    ${novo?html`<${NovoChamado} local=${novo} onClose=${()=>setNovo(null)}/>`:null}</div>`}

/* ================= RH: recursos humanos do hotel ================= */
const _rhD=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const _mesAtual=()=>String(new Date().getMonth()+1).padStart(2,'0');
/* dados extras dos colaboradores de exemplo */
const RH_FICHAS={st1:{admissao:'2019-03-11',nascimento:'1980-07-02',salario:12500},st2:{admissao:'2021-05-03',nascimento:'1992-'+_mesAtual()+'-28',salario:4200},st3:{admissao:'2020-08-17',nascimento:'1985-01-14',salario:3900},
  st4:{admissao:'2022-02-01',nascimento:'1990-09-30',salario:3600},st5:{admissao:'2018-10-22',nascimento:'1983-'+_mesAtual()+'-09',salario:6800},st6:{admissao:'2024-06-10',nascimento:'1999-04-05',salario:2400},
  st7:{admissao:'2023-01-09',nascimento:'1995-12-18',salario:5200},st8:{admissao:_rhD(-40),nascimento:'2001-06-21',salario:2300},st9:{admissao:'2024-02-19',nascimento:'1997-03-03',salario:3100},
  st10:{admissao:'2021-11-08',nascimento:'1988-08-08',salario:7400},st11:{admissao:'2020-04-06',nascimento:'1986-02-25',salario:11000}};
const RH_TURNO_H={'Manhã':[6,14],'Tarde':[14,22],'Noite':[22,6],'Comercial':[8,17]};
const RH_DIAS=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
function _gerarPonto(){const out={};const ids=['st2','st3','st4','st5','st6','st7','st8'];const turnos={st2:'Manhã',st3:'Manhã',st4:'Noite',st5:'Tarde',st6:'Noite',st7:'Comercial',st8:'Tarde'};
  for(let k=1;k<=12;k++){const dt=_rhD(-k);const wd=new Date(dt+'T12:00:00').getDay();if(wd===0)continue;ids.forEach((s,i)=>{if((k+i)%9===0)return;const [h0,h1]=RH_TURNO_H[turnos[s]];const late=(k+i)%5===0?18:((k*i)%7===0?6:0);const extra=(k+i)%6===0?75:0;
    const ent=h0*60+late;let sai=(h1<h0?h1+24:h1)*60+extra;out['pt_'+s+'_'+dt]={id:'pt_'+s+'_'+dt,staffId:s,date:dt,entrada:ent,saida:sai}})}
  return out}
EXTRA_SEED.ponto=_gerarPonto();
EXTRA_SEED.ferias={fe1:{id:'fe1',staffId:'st8',tipo:'Férias',inicio:_rhD(20),fim:_rhD(34),status:'pendente',obs:'Primeiras férias',at:Date.now()},
  fe2:{id:'fe2',staffId:'st4',tipo:'Atestado médico',inicio:_rhD(-1),fim:_rhD(1),status:'aprovado',obs:'Gripe (3 dias)',at:Date.now()},
  fe3:{id:'fe3',staffId:'st5',tipo:'Férias',inicio:_rhD(-60),fim:_rhD(-31),status:'aprovado',obs:'',at:Date.now()},
  fe4:{id:'fe4',staffId:'st3',tipo:'Férias',inicio:_rhD(45),fim:_rhD(59),status:'pendente',obs:'',at:Date.now()},
  fe5:{id:'fe5',staffId:'st1',tipo:'Férias',inicio:_rhD(-150),fim:_rhD(-121),status:'aprovado',obs:'',at:Date.now()},fe6:{id:'fe6',staffId:'st2',tipo:'Férias',inicio:_rhD(-210),fim:_rhD(-181),status:'aprovado',obs:'',at:Date.now()},
  fe7:{id:'fe7',staffId:'st7',tipo:'Férias',inicio:_rhD(-90),fim:_rhD(-76),status:'aprovado',obs:'',at:Date.now()},fe8:{id:'fe8',staffId:'st10',tipo:'Férias',inicio:_rhD(-250),fim:_rhD(-221),status:'aprovado',obs:'',at:Date.now()},
  fe9:{id:'fe9',staffId:'st11',tipo:'Férias',inicio:_rhD(-120),fim:_rhD(-91),status:'aprovado',obs:'',at:Date.now()},fe10:{id:'fe10',staffId:'st9',tipo:'Férias',inicio:_rhD(-60),fim:_rhD(-46),status:'aprovado',obs:'',at:Date.now()}};
EXTRA_SEED.vagas={vg1:{id:'vg1',depto:'governanca',cargo:'Camareira / Camareiro',qtd:2,status:'aberta',desde:_rhD(-12)},vg2:{id:'vg2',depto:'recepcao',cargo:'Recepcionista',qtd:1,status:'aberta',desde:_rhD(-5),obs:'Turno da noite'},vg3:{id:'vg3',depto:'aeb',cargo:'Garçom / Garçonete',qtd:1,status:'fechada',desde:_rhD(-40)}};
EXTRA_SEED.candidatos={cd1:{id:'cd1',vagaId:'vg1',nome:'Mariana Alves',contato:'(11) 98888-1010',etapa:'triagem',at:_rhD(-3)},cd2:{id:'cd2',vagaId:'vg1',nome:'Josefa Lima',contato:'(11) 97777-2020',etapa:'entrevista',at:_rhD(-6)},
  cd3:{id:'cd3',vagaId:'vg1',nome:'Patrícia Rocha',contato:'(11) 96666-3030',etapa:'proposta',at:_rhD(-8)},cd4:{id:'cd4',vagaId:'vg2',nome:'Lucas Ferreira',contato:'(11) 95555-4040',etapa:'entrevista',at:_rhD(-2)},cd5:{id:'cd5',vagaId:'vg2',nome:'Bianca Torres',contato:'(11) 94444-5050',etapa:'triagem',at:_rhD(-1)}};
EXTRA_SEED.cursos={tr1:{id:'tr1',nome:'Boas-vindas e cultura do hotel',deptos:'todos',validade:0},tr2:{id:'tr2',nome:'Atendimento ao hóspede',deptos:'recepcao,concierge,aeb',validade:24},
  tr3:{id:'tr3',nome:'Brigada de incêndio',deptos:'todos',validade:12},tr4:{id:'tr4',nome:'Boas práticas de higiene',deptos:'aeb,governanca',validade:12},
  tr5:{id:'tr5',nome:'NR-10 · segurança em eletricidade',deptos:'manutencao',validade:24},tr6:{id:'tr6',nome:'LGPD · dados dos hóspedes',deptos:'recepcao,adm,direcao',validade:24}};
EXTRA_SEED.treinos=(()=>{const o={};const put=(s,c,d)=>{o[s+'_'+c]={id:s+'_'+c,staffId:s,cursoId:c,data:d}};
  ['st1','st2','st3','st4','st5','st6','st7','st9','st10','st11'].forEach(s=>put(s,'tr1','2024-01-15'));['st1','st2','st3','st5','st7'].forEach(s=>put(s,'tr3',_rhD(-200)));['st4','st6'].forEach(s=>put(s,'tr3',_rhD(-400)));
  put('st2','tr2',_rhD(-300));put('st6','tr2',_rhD(-100));put('st5','tr4',_rhD(-90));put('st3','tr4',_rhD(-380));put('st4','tr5',_rhD(-500));put('st2','tr6',_rhD(-60));put('st7','tr6',_rhD(-120));return o})();
EXTRA_SEED.rhConfig={gorjeta:{id:'gorjeta',mes:new Date().getFullYear()+'-'+_mesAtual(),total:6400}};
function eqMigrar3(b){if((b.__mig3||0)>=1)return;const S=b.staff||{};for(const id in S){const f=RH_FICHAS[id];if(f){for(const k in f)if(S[id][k]==null)S[id][k]=f[k];if(S[id].vt==null){S[id].vt=true;S[id].vr=true;S[id].plano=id!=='st8'}}}b.__mig3=1}

/* utilidades */
function rhStaff(d,todos){return (d.staff||[]).filter(s=>todos||s.active!==false).slice().sort((a,b)=>(a.name||'').localeCompare(b.name||''))}
function rhNome(d,id){return ((d.staff||[]).find(s=>s.id===id)||{}).name||'—'}
function rhMeses(a,b){const x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return (y.getFullYear()-x.getFullYear())*12+(y.getMonth()-x.getMonth())}
const hhmm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function rhSegunda(iso0){const x=new Date(iso0+'T12:00:00');const wd=(x.getDay()+6)%7;x.setDate(x.getDate()-wd);return iso(x)}

/* ---------- indicadores do RH ---------- */
function RhIndicadores({go}){const {d}=useApp();const t=todayISO();const ym0=t.slice(0,7);const mes=t.slice(5,7);const st=rhStaff(d,true);const at=st.filter(s=>s.active!==false);
  const adm=st.filter(s=>(s.admissao||'').slice(0,7)===ym0).length;const desl=st.filter(s=>s.active===false&&(s.desligadoEm||'').slice(0,7)===ym0).length;const rot=at.length?Math.round((adm+desl)/2/at.length*1000)/10:0;
  const pt=(d.ponto||[]).filter(p=>p.date.slice(0,7)===ym0);const fer=d.ferias||[];const fora=fer.filter(f=>f.status==='aprovado'&&f.inicio<=t&&f.fim>=t);
  const aniv=at.filter(s=>(s.nascimento||'').slice(5,7)===mes).sort((a,b)=>a.nascimento.slice(8)<b.nascimento.slice(8)?-1:1);
  const venc=rhTreinosVencidos(d).length;const pend=fer.filter(f=>f.status==='pendente').length;const vagas=(d.vagas||[]).filter(v=>v.status==='aberta');
  const ferVenc=at.filter(s=>s.admissao&&rhMeses(s.admissao,t)>=11&&!fer.some(f=>f.staffId===s.id&&f.tipo==='Férias'&&f.status!=='recusado'&&rhMeses(f.inicio,t)<12));
  return html`<div className="stack"><p className="muted small">Visão geral da equipe do hotel: quem está trabalhando, quem está fora e o que o RH precisa resolver.</p>
    <div className="kpis"><${EqKpi} lbl="Colaboradores ativos" v=${at.length} sub=${'em '+new Set(at.map(s=>s.depto)).size+' departamentos'}/><${EqKpi} lbl="Rotatividade do mês" v=${String(rot).replace('.',',')+'%'} sub=${adm+' entrada(s) · '+desl+' saída(s)'}/><${EqKpi} lbl="Fora hoje" v=${fora.length} sub="férias ou afastamento"/><${EqKpi} lbl="Registros de ponto" v=${pt.length} sub="no mês"/></div>
    <div className="split"><section className="card stack wide"><h2>O que pede atenção</h2>
      ${[[pend,'pedido(s) de férias ou afastamento para aprovar','rh_ferias'],[ferVenc.length,'colaborador(es) com férias vencendo: '+ferVenc.map(s=>s.name).join(', '),'rh_ferias'],[venc,'treinamento(s) obrigatório(s) vencido(s) ou pendente(s)','rh_treino'],[vagas.length,'vaga(s) aberta(s): '+vagas.map(v=>v.cargo).join(', '),'rh_recrut'],[(d.candidatos||[]).filter(c=>c.origem==='site'&&c.etapa==='triagem').length,'currículo(s) novo(s) enviados pelo site para triar','rh_recrut'],[(d.candidatos||[]).filter(c=>c.entrevista&&c.entrevista.status==='solicitada').length,'pedido(s) de horário de entrevista para confirmar','rh_recrut']].filter(x=>x[0]>0).map(([n,l,p])=>html`<div key=${l} className="row nowrap between" style=${{borderLeft:'3px solid var(--gold)',paddingLeft:12}}><div className="b grow">${n} ${l}</div><button className="btn btn-sm" onClick=${()=>go(p)}>Abrir</button></div>`)}
      <h3>Equipe por departamento</h3>${Object.entries(DEPTOS).map(([k,l])=>{const n=at.filter(s=>s.depto===k).length;return html`<div key=${k} className="stack tight"><div className="row between small"><span>${l}</span><b>${n}</b></div><div style=${{height:8,borderRadius:4,background:'var(--surface2)',overflow:'hidden'}}><i style=${{display:'block',height:'100%',width:(at.length?n/at.length*100:0)+'%',background:'var(--gold)'}}></i></div></div>`})}</section>
    <section className="card stack"><h2>🎂 Aniversariantes do mês</h2>${aniv.length?aniv.map(s=>html`<div key=${s.id} className="row between"><span><b>${s.name}</b><div className="tiny muted">${DEPTOS[s.depto]||''}</div></span><span className="pill s-gold">${s.nascimento.slice(8)}/${mes}</span></div>`):html`<p className="small muted">Ninguém faz aniversário este mês.</p>`}
      <div className="divider"></div><h3>Fora hoje</h3>${fora.length?fora.map(f=>html`<div key=${f.id} className="small"><b>${rhNome(d,f.staffId)}</b> · ${f.tipo} até ${fdate(f.fim)}</div>`):html`<p className="small muted">Todos trabalhando.</p>`}</section></div></div>`}

/* ---------- ficha completa do colaborador ---------- */
function FichaColaborador({id,onClose}){const {d,me}=useApp();const s=(d.staff||[]).find(x=>x.id===id)||{};const [f,setF]=useState(Object.assign({cpf:'',rg:'',ctps:'',pis:'',endereco:'',emergencia:'',banco:'',admissao:'',nascimento:'',salario:'',email:'',phone:''},s));const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const [nota,setNota]=useState({tipo:'Promoção',texto:''});const [desl,setDesl]=useState({motivo:'',uniforme:false,cracha:false,acesso:false});
  async function save(){const c=Object.assign({},f);delete c.id;c.salario=parseFloat(String(c.salario).replace(',','.'))||0;if(c.cpf&&!cpfValido(c.cpf))return toast('CPF inválido.');await safe(Store.update('staff',id,c));audit(me,'Atualizou a ficha de '+s.name);toast('Ficha salva.');onClose()}
  async function addNota(){if(!nota.texto.trim())return toast('Escreva o registro.');const h=(s.historico||[]).concat([{at:Date.now(),tipo:nota.tipo,texto:nota.texto.trim(),por:me.name}]);await safe(Store.update('staff',id,{historico:h}));setNota({tipo:nota.tipo,texto:''});toast('Registro adicionado ao histórico.')}
  async function desligar(){if(!desl.motivo.trim())return toast('Informe o motivo do desligamento.');if(!(desl.uniforme&&desl.cracha&&desl.acesso))return toast('Marque todos os itens do checklist.');
    await safe(Store.update('staff',id,{active:false,desligadoEm:todayISO(),motivoDesl:desl.motivo.trim(),historico:(s.historico||[]).concat([{at:Date.now(),tipo:'Desligamento',texto:desl.motivo.trim(),por:me.name}])}));
    const u=(d.users||[]).find(x=>(x.email||'').toLowerCase()===(s.email||'').toLowerCase());if(u)await safe(Store.update('users',u.id,{blocked:true}));
    audit(me,'Desligou '+s.name+(u?' e bloqueou o acesso ao sistema':''));toast('Colaborador desligado'+(u?' e acesso ao sistema bloqueado':'')+'.');onClose()}
  const F=(l,k,p)=>html`<${Field} label=${l} id=${'fc-'+k}><input id=${'fc-'+k} value=${f[k]||''} placeholder=${p||''} onChange=${k==='cpf'?(e=>setF(Object.assign({},f,{cpf:maskCPF(e.target.value)}))):k==='phone'?(e=>setF(Object.assign({},f,{phone:maskTel(e.target.value)}))):set(k)}/><//>`;
  return html`<${Modal} title=${'Ficha · '+(s.name||'')} onClose=${onClose} wide=${true}>
    <div className="row" style=${{gap:8}}><span className="pill s-vist">${DEPTOS[s.depto]||s.depto}</span><span className="pill s-blk">${s.cargo}</span><span className="pill s-blk">Matrícula ${s.mat}</span>${s.active===false?html`<span className="pill s-sujo">Desligado em ${fdate(s.desligadoEm)}</span>`:null}</div>
    <h3>Documentos</h3><div className="row" style=${{alignItems:'flex-start'}}>${F('CPF','cpf','000.000.000-00')}${F('RG','rg')}${F('Carteira de trabalho','ctps')}${F('PIS','pis')}</div>
    <h3>Contato e endereço</h3><div className="row" style=${{alignItems:'flex-start'}}>${F('E-mail','email')}${F('Celular','phone','(11) 91234-5678')}</div>${F('Endereço','endereco','Rua, número, bairro, cidade')}${F('Contato de emergência','emergencia','Nome e telefone')}
    <h3>Contrato</h3><div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Admissão" id="fc-adm"><input id="fc-adm" type="date" value=${f.admissao||''} onChange=${set('admissao')}/><//><${Field} label="Nascimento" id="fc-nas"><input id="fc-nas" type="date" value=${f.nascimento||''} onChange=${set('nascimento')}/><//><${Field} label="Salário (R$)" id="fc-sal"><input id="fc-sal" inputMode="decimal" value=${f.salario||''} onChange=${set('salario')}/><//></div>${F('Dados bancários / Pix','banco')}
    <div className="row"><label className="check"><input type="checkbox" checked=${!!f.vt} onChange=${set('vt')}/>Vale-transporte</label><label className="check"><input type="checkbox" checked=${!!f.vr} onChange=${set('vr')}/>Vale-refeição</label><label className="check"><input type="checkbox" checked=${!!f.plano} onChange=${set('plano')}/>Plano de saúde</label></div>
    <button className="btn btn-gold" onClick=${save}>Salvar ficha</button>
    <div className="divider"></div><h3>Histórico</h3>
    ${(s.historico||[]).length?(s.historico||[]).slice().reverse().map((h,i)=>html`<div key=${i} className="small"><span className=${'pill '+(h.tipo==='Advertência'||h.tipo==='Desligamento'?'s-sujo':h.tipo==='Promoção'?'s-ok':'s-vist')}>${h.tipo}</span> ${h.texto} <span className="tiny muted">· ${fdt(h.at)} · ${h.por||''}</span></div>`):html`<p className="small muted">Nenhum registro ainda.</p>`}
    <div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Tipo" id="fc-nt"><select id="fc-nt" value=${nota.tipo} onChange=${e=>setNota(Object.assign({},nota,{tipo:e.target.value}))}>${['Promoção','Mudança de cargo','Elogio','Advertência','Observação'].map(x=>html`<option key=${x}>${x}</option>`)}</select><//><${Field} label="Descrição" id="fc-nx"><input id="fc-nx" value=${nota.texto} onChange=${e=>setNota(Object.assign({},nota,{texto:e.target.value}))}/><//><button className="btn" onClick=${addNota}>Adicionar</button></div>
    ${s.active!==false?html`<div className="divider"></div><h3>Desligamento</h3><${Field} label="Motivo" id="fc-dm"><input id="fc-dm" value=${desl.motivo} onChange=${e=>setDesl(Object.assign({},desl,{motivo:e.target.value}))} placeholder="Ex.: pedido de demissão"/><//>
      <div className="stack tight">${[['uniforme','Uniforme devolvido'],['cracha','Crachá devolvido'],['acesso','Acesso ao sistema será bloqueado']].map(([k,l])=>html`<label key=${k} className="check"><input type="checkbox" checked=${desl[k]} onChange=${e=>setDesl(Object.assign({},desl,{[k]:e.target.checked}))}/>${l}</label>`)}</div>
      <${ConfirmBtn} label="Desligar colaborador" confirmLabel="Toque de novo para desligar" onConfirm=${desligar}/>`:null}<//>`}

/* ---------- escalas e turnos ---------- */
function RhEscalas(){const {d,me}=useApp();const [semana,setSemana]=useState(()=>rhSegunda(todayISO()));const [dep,setDep]=useState('todos');
  const st=rhStaff(d).filter(s=>dep==='todos'||s.depto===dep);const OPC=['Manhã','Tarde','Noite','Comercial','Folga'];
  const padrao=s=>{const t=s.turno||'Manhã';const folgas=s.regime==='5x2'||s.regime==='Comercial 5x2'?[5,6]:s.regime==='12x36'?[1,3,5]:[6];return RH_DIAS.map((_,i)=>folgas.includes(i)?'Folga':t)};
  const dias=s=>{const e=(d.escalas||[]).find(x=>x.id===s.id+'_'+semana);return e?e.dias:padrao(s)};
  /* jornada por turno conforme o regime: 6x1 = 7h20 (44 h/semana), 5x2 = 8h48, 12x36 = 12 h */
  const porTurno=s=>s.regime==='6x1'?44/6:s.regime==='12x36'?12:8.8;const horas=(ds,s)=>Math.round(ds.filter(x=>x!=='Folga').length*porTurno(s)*10)/10;
  const descansoRuim=ds=>ds.some((x,i)=>i<6&&x==='Noite'&&(ds[i+1]==='Manhã'));
  async function mudar(s,i,v){const ds=dias(s).slice();ds[i]=v;await safe(Store.set('escalas',s.id+'_'+semana,{staffId:s.id,semana,dias:ds}));}
  const cor={Manhã:'s-limp',Tarde:'s-vist',Noite:'s-occ',Comercial:'s-ok',Folga:'s-blk'};
  return html`<div className="stack"><p className="muted small">Quem trabalha em cada dia e turno. Pela CLT: até 44 h por semana e no mínimo 11 h de descanso entre um turno e outro.</p>
    <div className="card mt-bar"><div className="row"><button className="btn btn-sm" onClick=${()=>setSemana(addDays(semana,-7))}><${Icon} n="back" s=${16}/></button><b>Semana de ${fdate(semana)} a ${fdate(addDays(semana,6))}</b><button className="btn btn-sm" onClick=${()=>setSemana(addDays(semana,7))}><${Icon} n="next" s=${16}/></button></div>
      <label className="mt-local"><span className="small muted">Departamento</span><select value=${dep} onChange=${e=>setDep(e.target.value)}><option value="todos">Todos</option>${Object.entries(DEPTOS).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select></label></div>
    <div className="card table-wrap"><table><thead><tr><th>Colaborador</th>${RH_DIAS.map((x,i)=>html`<th key=${x}>${x} ${fdate(addDays(semana,i)).split(' ')[0]}</th>`)}<th>Horas</th></tr></thead><tbody>
      ${st.map(s=>{const ds=dias(s);const h=horas(ds,s);const lim=s.regime!=='12x36'&&h>44.05;const bad=descansoRuim(ds);return html`<tr key=${s.id}><td><b>${s.name}</b><div className="tiny muted">${s.cargo}</div></td>${ds.map((x,i)=>html`<td key=${i}><select aria-label=${s.name+' '+RH_DIAS[i]} className=${'esc-sel pill '+cor[x]} value=${x} onChange=${e=>mudar(s,i,e.target.value)}>${OPC.map(o=>html`<option key=${o}>${o}</option>`)}</select></td>`)}
        <td><b style=${{color:lim?'var(--s-sujo)':'inherit'}}>${String(h).replace('.',',')} h</b><div className="tiny muted">${s.regime}</div>${lim?html`<div className="tiny" style=${{color:'var(--s-sujo)'}}>Passa de 44 h</div>`:null}${bad?html`<div className="tiny" style=${{color:'var(--s-sujo)'}}>Noite seguida de manhã: menos de 11 h de descanso</div>`:null}</td></tr>`})}
    </tbody></table></div></div>`}

/* ---------- ponto e frequência ---------- */
function RhPonto(){const {d,me}=useApp();const t=todayISO();const ym0=t.slice(0,7);const st=rhStaff(d);const pt=d.ponto||[];
  const inicio=s=>(RH_TURNO_H[s.turno]||RH_TURNO_H['Manhã'])[0]*60;
  const resumo=s=>{const r=pt.filter(p=>p.staffId===s.id&&p.date.slice(0,7)===ym0);let extra=0,atraso=0,saldo=0;r.forEach(p=>{if(p.saida==null)return;const w=p.saida-p.entrada;const dev=w-(s.turno==='Comercial'?540:480);saldo+=dev;if(dev>0)extra+=dev;if(p.entrada-inicio(s)>10)atraso++});
    const dias=new Set(r.map(p=>p.date)).size;const esperado=(()=>{let n=0;for(let i=1;i<new Date().getDate();i++){const x=new Date();x.setDate(i);if(x.getDay()!==0)n++}return n})();return {dias,falta:Math.max(0,Math.round(esperado*6/7)-dias),extra,atraso,saldo}};
  const hoje=s=>pt.find(p=>p.staffId===s.id&&p.date===t);
  async function bater(s){const h=hoje(s);const now=new Date();const m=now.getHours()*60+now.getMinutes();if(!h){await safe(Store.set('ponto','pt_'+s.id+'_'+t,{staffId:s.id,date:t,entrada:m,saida:null}));toast('Entrada de '+s.name+' às '+hhmm(m)+'.')}else if(h.saida==null){await safe(Store.update('ponto',h.id,{saida:m<h.entrada?m+1440:m}));toast('Saída de '+s.name+' às '+hhmm(m)+'.')}audit(me,'Registrou ponto de '+s.name)}
  const fmtH=m=>(m<0?'-':'')+Math.floor(Math.abs(m)/60)+'h'+String(Math.abs(m)%60).padStart(2,'0');
  return html`<div className="stack"><p className="muted small">Entradas e saídas de hoje e o resumo do mês: faltas, atrasos (mais de 10 min), horas extras e banco de horas.</p>
    <div className="card table-wrap"><table><thead><tr><th>Colaborador</th><th>Turno</th><th>Hoje</th><th>Dias no mês</th><th>Faltas</th><th>Atrasos</th><th>Horas extras</th><th>Banco de horas</th><th></th></tr></thead><tbody>
      ${st.map(s=>{const r=resumo(s);const h=hoje(s);return html`<tr key=${s.id}><td><b>${s.name}</b><div className="tiny muted">${DEPTOS[s.depto]||''}</div></td><td className="small">${s.turno}</td>
        <td className="small">${h?hhmm(h.entrada)+(h.saida!=null?' → '+hhmm(h.saida):' · trabalhando'):html`<span className="muted">—</span>`}</td><td className="num">${r.dias}</td>
        <td className="num" style=${{color:r.falta?'var(--s-sujo)':'inherit'}}>${r.falta}</td><td className="num">${r.atraso}</td><td className="num">${fmtH(r.extra)}</td><td className="num"><span className=${'pill '+(r.saldo>=0?'s-ok':'s-sujo')}>${fmtH(r.saldo)}</span></td>
        <td>${!h||h.saida==null?html`<button className="btn btn-sm" onClick=${()=>bater(s)}>${h?'Registrar saída':'Registrar entrada'}</button>`:html`<span className="tiny muted">Dia fechado</span>`}</td></tr>`})}
    </tbody></table></div></div>`}

/* ---------- férias e afastamentos ---------- */
const FER_ST={pendente:['Aguardando aprovação','limp'],aprovado:['Aprovado','ok'],recusado:['Recusado','sujo']};
function RhFerias(){const {d,me}=useApp();const t=todayISO();const st=rhStaff(d);const [f,setF]=useState({staffId:(st[0]||{}).id||'',tipo:'Férias',inicio:addDays(t,30),fim:addDays(t,44),obs:''});const set=k=>e=>setF(Object.assign({},f,{[k]:e.target.value}));
  const all=(d.ferias||[]).slice().sort((a,b)=>a.inicio<b.inicio?1:-1);const [tab,setTab]=useState('todos');const list=all.filter(x=>tab==='todos'||x.status===tab);
  const venc=st.filter(s=>s.admissao&&rhMeses(s.admissao,t)>=11&&!all.some(x=>x.staffId===s.id&&x.tipo==='Férias'&&x.status!=='recusado'&&rhMeses(x.inicio,t)<12));
  async function add(e){e.preventDefault();if(!f.staffId||!f.inicio||!f.fim||f.fim<f.inicio)return toast('Confira o colaborador e as datas.');await safe(Store.add('ferias',Object.assign({},f,{status:f.tipo==='Atestado médico'?'aprovado':'pendente',at:Date.now(),por:me.name})));audit(me,'Registrou '+f.tipo+' de '+rhNome(d,f.staffId));setF(Object.assign({},f,{obs:''}));toast('Registrado.')}
  async function decidir(x,s){await safe(Store.update('ferias',x.id,{status:s,decididoPor:me.name}));audit(me,(s==='aprovado'?'Aprovou ':'Recusou ')+x.tipo+' de '+rhNome(d,x.staffId));toast(s==='aprovado'?'Aprovado.':'Recusado.')}
  const dias=x=>Math.round((new Date(x.fim+'T12:00:00')-new Date(x.inicio+'T12:00:00'))/864e5)+1;
  return html`<div className="stack"><p className="muted small">Pedidos de férias, atestados e licenças. Pela CLT, as férias devem ser tiradas até 12 meses depois de completar 1 ano de trabalho.</p>
    ${venc.length?html`<div className="note"><${Icon} n="bell" s=${18}/><span><b>Férias vencendo:</b> ${venc.map(s=>s.name+' ('+rhMeses(s.admissao,t)+' meses de casa)').join(', ')}</span></div>`:null}
    <form className="card stack" onSubmit=${add}><h2>Novo pedido</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Colaborador" id="fe-s"><select id="fe-s" value=${f.staffId} onChange=${set('staffId')}>${st.map(s=>html`<option key=${s.id} value=${s.id}>${s.name}</option>`)}</select><//><${Field} label="Tipo" id="fe-t"><select id="fe-t" value=${f.tipo} onChange=${set('tipo')}>${['Férias','Atestado médico','Licença-maternidade','Licença-paternidade','Folga compensatória','Outro'].map(x=>html`<option key=${x}>${x}</option>`)}</select><//><${Field} label="Início" id="fe-i"><input id="fe-i" type="date" value=${f.inicio} onChange=${set('inicio')}/><//><${Field} label="Fim" id="fe-f"><input id="fe-f" type="date" value=${f.fim} onChange=${set('fim')}/><//><${Field} label="Observação" id="fe-o"><input id="fe-o" value=${f.obs} onChange=${set('obs')}/><//><button className="btn btn-gold">Registrar</button></div></form>
    <${EqChips} value=${tab} onChange=${setTab} opts=${[['todos','Todos',all.length],['pendente','Para aprovar',all.filter(x=>x.status==='pendente').length],['aprovado','Aprovados'],['recusado','Recusados']]}/>
    <div className="card table-wrap"><table><thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th>Dias</th><th>Situação</th><th></th></tr></thead><tbody>
      ${list.map(x=>html`<tr key=${x.id}><td><b>${rhNome(d,x.staffId)}</b>${x.obs?html`<div className="tiny muted">${x.obs}</div>`:null}</td><td>${x.tipo}</td><td>${fdate(x.inicio)} → ${fdate(x.fim)}${x.inicio<=t&&x.fim>=t&&x.status==='aprovado'?html` <span className="pill s-vist">Agora</span>`:null}</td><td className="num">${dias(x)}</td><td><span className=${'pill s-'+FER_ST[x.status][1]}>${FER_ST[x.status][0]}</span></td>
        <td>${x.status==='pendente'?html`<div className="row"><button className="btn btn-sm btn-gold" onClick=${()=>decidir(x,'aprovado')}>Aprovar</button><${ConfirmBtn} label="Recusar" onConfirm=${()=>decidir(x,'recusado')}/></div>`:null}</td></tr>`)}
    </tbody></table>${!list.length?html`<div className="empty">Nada aqui.</div>`:null}</div></div>`}

/* ---------- recrutamento ---------- */
const CD_ETAPAS=[['triagem','Triagem'],['entrevista','Entrevista'],['proposta','Proposta'],['contratado','Contratado'],['recusado','Não seguiu']];
function RhRecrutamento(){const {d,me}=useApp();const [verCv,setVerCv]=useState(null);const [agendar,setAgendar]=useState(null);const vagas=(d.vagas||[]).slice().sort((a,b)=>(a.status==='aberta'?0:1)-(b.status==='aberta'?0:1));const cands=d.candidatos||[];
  const [nv,setNv]=useState({depto:'governanca',cargo:CARGOS.governanca[0],qtd:'1',obs:''});const [nc,setNc]=useState({vagaId:(vagas.find(v=>v.status==='aberta')||{}).id||'',nome:'',contato:''});const [adm,setAdm]=useState(null);
  async function addVaga(e){e.preventDefault();await safe(Store.add('vagas',{depto:nv.depto,cargo:nv.cargo,qtd:Math.max(1,parseInt(nv.qtd)||1),obs:nv.obs.trim(),status:'aberta',desde:todayISO()}));audit(me,'Abriu vaga de '+nv.cargo);setNv(Object.assign({},nv,{obs:''}));toast('Vaga aberta.')}
  async function addCand(e){e.preventDefault();if(!nc.vagaId||!nc.nome.trim())return toast('Escolha a vaga e informe o nome.');await safe(Store.add('candidatos',{vagaId:nc.vagaId,nome:nc.nome.trim(),contato:nc.contato.trim(),etapa:'triagem',at:todayISO()}));setNc(Object.assign({},nc,{nome:'',contato:''}));toast('Candidato adicionado.')}
  async function mover(c,et){await safe(Store.update('candidatos',c.id,{etapa:et}));if(et==='contratado')setAdm(c)}
  async function fechar(v){await safe(Store.update('vagas',v.id,{status:v.status==='aberta'?'fechada':'aberta'}));toast(v.status==='aberta'?'Vaga fechada.':'Vaga reaberta.')}
  return html`<div className="stack"><p className="muted small">Vagas abertas, candidatos em cada etapa e o checklist do primeiro dia de quem for contratado.</p>
    <div className="cards">${vagas.map(v=>{const cs=cands.filter(c=>c.vagaId===v.id);return html`<div key=${v.id} className="card stack tight"><div className="row between nowrap"><b>${v.cargo}</b><span className=${'pill '+(v.status==='aberta'?'s-ok':'s-blk')}>${v.status==='aberta'?'Aberta':'Fechada'}</span></div><span className="small muted">${DEPTOS[v.depto]} · ${v.qtd} vaga${v.qtd>1?'s':''}${v.obs?' · '+v.obs:''}</span><span className="tiny muted">Desde ${fdate(v.desde)} · ${cs.length} candidato(s)</span><button className="btn btn-sm" onClick=${()=>fechar(v)}>${v.status==='aberta'?'Fechar vaga':'Reabrir'}</button></div>`})}</div>
    <${AgendaEntrevistas} onAgendar=${setAgendar}/>
    <h2>Candidatos</h2><div className="board">${CD_ETAPAS.map(([k,l])=>{const col=cands.filter(c=>c.etapa===k);return html`<div key=${k} className="stack"><div className="col-h"><h3>${l}</h3><span className="pill s-blk">${col.length}</span></div>
      ${col.map(c=>{const v=vagas.find(x=>x.id===c.vagaId)||{};const i=CD_ETAPAS.findIndex(x=>x[0]===k);return html`<div key=${c.id} className="card ticket"><div className="row between nowrap"><b>${c.nome}</b>${c.origem==='site'?html`<span className="pill s-gold">Site</span>`:null}</div><span className="tiny muted">${v.cargo||('Banco de talentos · '+(DEPTOS[c.area]||''))} · ${c.contato||''}</span>${c.curriculo?html`<button className="link small" style=${{alignSelf:'flex-start'}} onClick=${()=>setVerCv(c)}>Ver currículo</button>`:null}${c.entrevista&&c.entrevista.data?html`<span className=${'pill tiny '+(ENTREV_ST[c.entrevista.status]||['','s-blk'])[1]} style=${{alignSelf:'flex-start'}}>Entrevista ${diaCurto(c.entrevista.data)} ${c.entrevista.hora}</span>`:null}${k==='triagem'||k==='entrevista'?html`<button className="link small" style=${{alignSelf:'flex-start'}} onClick=${()=>setAgendar(c)}>${c.entrevista&&c.entrevista.data?'Reagendar entrevista':'Agendar entrevista'}</button>`:null}
        ${k!=='contratado'&&k!=='recusado'?html`<div className="row"><button className="btn btn-sm btn-gold" onClick=${()=>mover(c,CD_ETAPAS[i+1][0])}>${CD_ETAPAS[i+1][1]} →</button><button className="btn btn-sm" onClick=${()=>mover(c,'recusado')}>Não seguiu</button></div>`:null}</div>`})}${!col.length?html`<div className="card empty small">Ninguém</div>`:null}</div>`})}</div>
    <div className="split"><form className="card stack" onSubmit=${addCand}><h2>Novo candidato</h2><${Field} label="Vaga" id="rc-v"><select id="rc-v" value=${nc.vagaId} onChange=${e=>setNc(Object.assign({},nc,{vagaId:e.target.value}))}>${vagas.filter(v=>v.status==='aberta').map(v=>html`<option key=${v.id} value=${v.id}>${v.cargo}</option>`)}</select><//><${Field} label="Nome" id="rc-n"><input id="rc-n" value=${nc.nome} onChange=${e=>setNc(Object.assign({},nc,{nome:e.target.value}))}/><//><${Field} label="Contato" id="rc-c"><input id="rc-c" value=${nc.contato} onChange=${e=>setNc(Object.assign({},nc,{contato:e.target.value}))}/><//><button className="btn btn-gold">Adicionar</button></form>
      <form className="card stack" onSubmit=${addVaga}><h2>Nova vaga</h2><div className="row" style=${{alignItems:'flex-start'}}><${Field} label="Departamento" id="rv-d"><select id="rv-d" value=${nv.depto} onChange=${e=>setNv(Object.assign({},nv,{depto:e.target.value,cargo:CARGOS[e.target.value][0]}))}>${Object.entries(DEPTOS).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//><${Field} label="Cargo" id="rv-c"><select id="rv-c" value=${nv.cargo} onChange=${e=>setNv(Object.assign({},nv,{cargo:e.target.value}))}>${CARGOS[nv.depto].map(c=>html`<option key=${c}>${c}</option>`)}</select><//></div><div className="row"><${Field} label="Quantidade" id="rv-q"><input id="rv-q" type="number" min="1" value=${nv.qtd} onChange=${e=>setNv(Object.assign({},nv,{qtd:e.target.value}))}/><//><${Field} label="Observação" id="rv-o"><input id="rv-o" value=${nv.obs} onChange=${e=>setNv(Object.assign({},nv,{obs:e.target.value}))}/><//></div><button className="btn btn-gold">Abrir vaga</button></form></div>
    ${adm?html`<${AdmissaoModal} c=${adm} onClose=${()=>setAdm(null)}/>`:null}${verCv?html`<${VerCurriculo} c=${verCv} onClose=${()=>setVerCv(null)}/>`:null}${agendar?html`<${AgendarEntrevista} c=${agendar} me=${me} onClose=${()=>setAgendar(null)}/>`:null}</div>`}
function AdmissaoModal({c,onClose}){const {d,me}=useApp();const v=(d.vagas||[]).find(x=>x.id===c.vagaId)||{depto:c.area,cargo:(CARGOS[c.area]||[''])[0]};const [ck,setCk]=useState({docs:false,uniforme:false,cracha:false,login:false,treino:false});
  const itens=[['docs','Documentos entregues (CPF, RG, carteira de trabalho, comprovante de endereço)'],['uniforme','Uniforme entregue'],['cracha','Crachá feito'],['login','Login no sistema combinado (usuário e senha provisória da equipe)'],['treino','Treinamento de boas-vindas agendado']];
  async function save(){const n=(d.staff||[]).length;await safe(Store.add('staff',{mat:String(1001+n),name:c.nome,depto:v.depto||'recepcao',cargo:v.cargo||'',regime:'6x1',turno:'Manhã',email:'',active:true,admissao:todayISO(),phone:c.contato||'',historico:[{at:Date.now(),tipo:'Admissão',texto:'Contratado(a) pelo recrutamento',por:me.name}],checklistAdmissao:ck}));audit(me,'Contratou '+c.nome+' ('+(v.cargo||'')+')');toast(c.nome+' foi adicionado(a) à equipe.');onClose()}
  return html`<${Modal} title=${'Admissão · '+c.nome} onClose=${onClose}><p className="small muted">${v.cargo} · ${DEPTOS[v.depto]||''}</p>${itens.map(([k,l])=>html`<label key=${k} className="check"><input type="checkbox" checked=${ck[k]} onChange=${e=>setCk(Object.assign({},ck,{[k]:e.target.checked}))}/>${l}</label>`)}<button className="btn btn-gold" onClick=${save}>Adicionar à equipe</button><//>`}

/* ---------- treinamentos ---------- */
function rhCursosDe(cursos,s){return cursos.filter(c=>c.deptos==='todos'||String(c.deptos).split(',').includes(s.depto))}
function rhTreinoSt(d,s,c){const tr=(d.treinos||[]).find(x=>x.staffId===s.id&&x.cursoId===c.id);if(!tr)return ['Pendente','sujo',null];if(c.validade&&rhMeses(tr.data,todayISO())>=c.validade)return ['Vencido','sujo',tr];if(c.validade&&rhMeses(tr.data,todayISO())>=c.validade-1)return ['Vence logo','limp',tr];return ['Em dia','ok',tr]}
function rhTreinosVencidos(d){const cursos=d.cursos||[];const out=[];rhStaff(d).forEach(s=>rhCursosDe(cursos,s).forEach(c=>{if(rhTreinoSt(d,s,c)[1]==='sujo')out.push([s,c])}));return out}
function RhTreinamentos(){const {d,me}=useApp();const cursos=d.cursos||[];const st=rhStaff(d);const [dep,setDep]=useState('todos');const [nc,setNc]=useState({nome:'',deptos:'todos',validade:'12'});
  async function feito(s,c){await safe(Store.set('treinos',s.id+'_'+c.id,{staffId:s.id,cursoId:c.id,data:todayISO()}));audit(me,s.name+' concluiu o treinamento '+c.nome);toast('Treinamento registrado.')}
  async function addCurso(e){e.preventDefault();if(!nc.nome.trim())return toast('Informe o nome do curso.');await safe(Store.add('cursos',{nome:nc.nome.trim(),deptos:nc.deptos,validade:parseInt(nc.validade)||0}));setNc(Object.assign({},nc,{nome:''}));toast('Curso criado.')}
  const lista=st.filter(s=>dep==='todos'||s.depto===dep);const pend=rhTreinosVencidos(d).length;
  return html`<div className="stack"><p className="muted small">Cursos obrigatórios por departamento, quem já fez e a validade dos certificados.</p>
    <div className="kpis"><${EqKpi} lbl="Cursos" v=${cursos.length}/><${EqKpi} lbl="Pendentes ou vencidos" v=${pend} tone=${pend?'var(--s-sujo)':null}/></div>
    <div className="card mt-bar"><label className="mt-local"><span className="small muted">Departamento</span><select value=${dep} onChange=${e=>setDep(e.target.value)}><option value="todos">Todos</option>${Object.entries(DEPTOS).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select></label></div>
    <div className="card table-wrap"><table><thead><tr><th>Colaborador</th>${cursos.map(c=>html`<th key=${c.id} title=${c.nome}>${c.nome.split(' ·')[0]}<div className="tiny muted">${c.validade?'vale '+c.validade+' meses':'sem validade'}</div></th>`)}</tr></thead><tbody>
      ${lista.map(s=>html`<tr key=${s.id}><td><b>${s.name}</b><div className="tiny muted">${DEPTOS[s.depto]||''}</div></td>${cursos.map(c=>{const obr=rhCursosDe([c],s).length;if(!obr)return html`<td key=${c.id}><span className="muted">—</span></td>`;const [l,k,tr]=rhTreinoSt(d,s,c);return html`<td key=${c.id}><span className=${'pill s-'+k}>${l}</span>${tr?html`<div className="tiny muted">${fdate(tr.data)}</div>`:null}${k!=='ok'?html`<button className="link tiny" onClick=${()=>feito(s,c)}>Marcar feito hoje</button>`:null}</td>`})}</tr>`)}
    </tbody></table></div>
    <form className="card stack" onSubmit=${addCurso}><h2>Novo curso</h2><div className="row" style=${{alignItems:'flex-end'}}><${Field} label="Nome" id="tc-n"><input id="tc-n" value=${nc.nome} onChange=${e=>setNc(Object.assign({},nc,{nome:e.target.value}))}/><//><${Field} label="Obrigatório para" id="tc-d"><select id="tc-d" value=${nc.deptos} onChange=${e=>setNc(Object.assign({},nc,{deptos:e.target.value}))}><option value="todos">Todos</option>${Object.entries(DEPTOS).map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select><//><${Field} label="Validade (meses, 0 = sem)" id="tc-v"><input id="tc-v" type="number" min="0" value=${nc.validade} onChange=${e=>setNc(Object.assign({},nc,{validade:e.target.value}))}/><//><button className="btn btn-gold">Criar</button></div></form></div>`}

/* ---------- folha e benefícios ---------- */
const RH_VT=220,RH_VR=650,RH_PLANO=480;
function RhFolha(){const {d,me}=useApp();const st=rhStaff(d);const cfg=(d.rhConfig||[]).find(x=>x.id==='gorjeta')||{total:0};const [gj,setGj]=useState(String(cfg.total||''));
  const custo=s=>(+s.salario||0)+(s.vt?RH_VT:0)+(s.vr?RH_VR:0)+(s.plano?RH_PLANO:0);
  const porDep=Object.entries(DEPTOS).map(([k,l])=>[l,st.filter(s=>s.depto===k).reduce((a,s)=>a+custo(s),0),st.filter(s=>s.depto===k).length]).filter(x=>x[2]);
  const total=st.reduce((a,s)=>a+custo(s),0);const sal=st.reduce((a,s)=>a+(+s.salario||0),0);const ben=total-sal;const gt=parseFloat(String(gj).replace(',','.'))||0;const porPessoa=st.length?r2(gt/st.length):0;
  async function salvarGj(){await safe(Store.set('rhConfig','gorjeta',{mes:todayISO().slice(0,7),total:gt}));audit(me,'Definiu a gorjeta do mês: '+money(gt));toast('Gorjeta do mês salva.')}
  return html`<div className="stack"><p className="muted small">Resumo do custo da equipe no mês: salários, benefícios e a divisão da taxa de serviço (gorjeta). Valores de exemplo.</p>
    <div className="kpis"><${EqKpi} lbl="Custo total da equipe" v=${money(total)} sub="no mês"/><${EqKpi} lbl="Salários" v=${money(sal)}/><${EqKpi} lbl="Benefícios" v=${money(ben)} sub="VT, VR e plano de saúde"/><${EqKpi} lbl="Gorjeta por pessoa" v=${money(porPessoa)} sub=${'de '+money(gt)+' no mês'}/></div>
    <div className="split"><section className="card stack wide"><h2>Por colaborador</h2><div className="table-wrap"><table><thead><tr><th>Colaborador</th><th>Salário</th><th>VT</th><th>VR</th><th>Plano</th><th>Custo</th></tr></thead><tbody>
      ${st.map(s=>html`<tr key=${s.id}><td><b>${s.name}</b><div className="tiny muted">${s.cargo}</div></td><td className="num">${money(s.salario)}</td><td>${s.vt?'✓':'—'}</td><td>${s.vr?'✓':'—'}</td><td>${s.plano?'✓':'—'}</td><td className="num"><b>${money(custo(s))}</b></td></tr>`)}</tbody></table></div></section>
      <section className="card stack"><h2>Por departamento</h2>${porDep.map(([l,v,n])=>html`<div key=${l} className="stack tight"><div className="row between small"><span>${l} (${n})</span><b className="num">${money(v)}</b></div><div style=${{height:8,borderRadius:4,background:'var(--surface2)',overflow:'hidden'}}><i style=${{display:'block',height:'100%',width:(total?v/total*100:0)+'%',background:'var(--gold)'}}></i></div></div>`)}
        <div className="divider"></div><h3>Gorjeta / taxa de serviço do mês</h3><p className="tiny muted">Dividida igualmente entre os ${st.length} colaboradores ativos.</p><div className="row"><input inputMode="decimal" aria-label="Total da gorjeta no mês" value=${gj} onChange=${e=>setGj(e.target.value)} style=${{flex:'1 1 120px'}}/><button className="btn btn-gold" onClick=${salvarGj}>Salvar</button></div></section></div></div>`}

/* ---------- central de aprovações da gerência / direção ---------- */
function Aprovacoes(){const {d,me}=useApp();const t=todayISO();
  const pc=(d.purchases||[]).filter(p=>p.status==='aguardando').sort((a,b)=>b.est-a.est);
  const bl=(d.bills||[]).filter(b=>b.status==='aberta'&&b.type==='pagar'&&!b.approved).sort((a,b)=>a.due<b.due?-1:1);
  const fe=(d.ferias||[]).filter(x=>x.status==='pendente').sort((a,b)=>a.inicio<b.inicio?-1:1);
  async function compra(p,ok){await safe(Store.update('purchases',p.id,{status:ok?'aprovado':'recusado',decidedBy:me.name,decidedAt:Date.now()}));
    if(ok)await safe(Store.add('bills',{type:'pagar',desc:'Compra: '+p.item,party:p.supplier||'Fornecedor',due:addDays(t,15),amount:p.est,status:'aberta',approved:true,createdBy:me.id,createdByName:me.name,at:Date.now(),purchaseId:p.id}));
    audit(me,(ok?'Aprovou':'Recusou')+' a compra '+p.item+' ('+money(p.est)+')');toast(ok?'Compra aprovada e lançada no financeiro.':'Compra recusada.')}
  async function conta(b){if(b.createdBy===me.id)return toast('Quem lançou a conta não pode aprovar.');await safe(Store.update('bills',b.id,{approved:true,approvedBy:me.name,approvedAt:Date.now()}));audit(me,'Aprovou a conta '+b.desc+' '+money(b.amount));toast('Conta aprovada para pagamento.')}
  async function ferias(x,ok){await safe(Store.update('ferias',x.id,{status:ok?'aprovado':'recusado',decididoPor:me.name}));audit(me,(ok?'Aprovou ':'Recusou ')+x.tipo+' de '+rhNome(d,x.staffId));toast(ok?'Aprovado.':'Recusado.')}
  const total=pc.length+bl.length+fe.length;const valor=eqSum(pc,p=>p.est)+eqSum(bl);
  const Sec=(titulo,ic,n,body)=>html`<section className="card stack"><div className="row between nowrap"><h2 className="row nowrap" style=${{gap:10}}><span className="mt-ic"><${Icon} n=${ic} s=${18}/></span>${titulo}</h2><span className=${'pill '+(n?'s-limp':'s-ok')}>${n?n+' aguardando':'Em dia'}</span></div>${n?body:html`<p className="small muted">Nada para aprovar.</p>`}</section>`;
  return html`<div className="stack"><p className="muted small">Tudo o que precisa da decisão da gerência, num lugar só: compras, contas a pagar e pedidos de férias.</p>
    <div className="kpis"><${EqKpi} lbl="Aguardando decisão" v=${total} tone=${total?'var(--s-sujo)':null}/><${EqKpi} lbl="Valor em compras e contas" v=${money(valor)}/><${EqKpi} lbl="Pedidos de férias" v=${fe.length}/></div>
    ${Sec('Compras','box',pc.length,html`<div className="table-wrap"><table><thead><tr><th>Item</th><th>Categoria</th><th>Pedido por</th><th>Valor</th><th></th></tr></thead><tbody>${pc.map(p=>html`<tr key=${p.id}><td><b>${p.item}</b><div className="tiny muted">${p.supplier||'Sem fornecedor'}</div></td><td className="small">${p.cat}</td><td className="small">${p.by} · ${fdt(p.at)}</td><td className="num"><b>${money(p.est)}</b></td><td><div className="row nowrap"><button className="btn btn-sm btn-gold" onClick=${()=>compra(p,true)}>Aprovar</button><${ConfirmBtn} label="Recusar" onConfirm=${()=>compra(p,false)}/></div></td></tr>`)}</tbody></table></div>`)}
    ${Sec('Contas a pagar','receipt',bl.length,html`<div className="table-wrap"><table><thead><tr><th>Conta</th><th>Vencimento</th><th>Lançada por</th><th>Valor</th><th></th></tr></thead><tbody>${bl.map(b=>html`<tr key=${b.id}><td><b>${b.desc}</b><div className="tiny muted">${b.party||''}</div></td><td>${fdate(b.due)}${b.due<t?html` <span className="pill s-sujo">Atrasada</span>`:null}</td><td className="small">${b.createdByName||'—'}</td><td className="num"><b>${money(b.amount)}</b></td><td><button className="btn btn-sm btn-gold" onClick=${()=>conta(b)}>Aprovar</button></td></tr>`)}</tbody></table></div>`)}
    ${Sec('Férias e afastamentos','sun',fe.length,html`<div className="table-wrap"><table><thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th></th></tr></thead><tbody>${fe.map(x=>html`<tr key=${x.id}><td><b>${rhNome(d,x.staffId)}</b>${x.obs?html`<div className="tiny muted">${x.obs}</div>`:null}</td><td>${x.tipo}</td><td>${fdate(x.inicio)} → ${fdate(x.fim)}</td><td><div className="row nowrap"><button className="btn btn-sm btn-gold" onClick=${()=>ferias(x,true)}>Aprovar</button><${ConfirmBtn} label="Recusar" onConfirm=${()=>ferias(x,false)}/></div></td></tr>`)}</tbody></table></div>`)}</div>`}

/* nome novo: Hotel Tatuyu, em Manaus (atualiza também os dados já salvos no navegador) */
const TATUYU_TXT=[["Clube 4 Estações","Clube Tatuyu"],["Suíte Vista Mar", "Suíte Vista Rio Negro"], ["Vista mar", "Vista Rio Negro"], ["vista para o mar", "vista para o Rio Negro"], ["de frente para o mar", "de frente para o Rio Negro"], ["à beira-mar", "às margens do Rio Negro"], ["Passeio de barco pelas ilhas", "Passeio de barco ao Encontro das Águas"], ["Trilha do Farol ao nascer do sol", "Trilha no MUSA · Museu da Amazônia"], ["City tour histórico", "Teatro Amazonas e centro histórico"], ["Jantar harmonizado com vinhos", "Jantar de culinária amazônica"]];
function eqTatuyuTxt(v){if(typeof v==='string'){TATUYU_TXT.forEach(([a,b])=>{v=v.split(a).join(b)});return v}if(Array.isArray(v))return v.map(eqTatuyuTxt);if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=eqTatuyuTxt(v[k]);return o}return v}
function eqMigrar4(b){if((b.__mig4||0)>=1)return;const h=b.settings&&b.settings.hotel;if(h){if(!h.name||h.name==='4 Estações')h.name='Tatuyu';if(!h.address||/Beira-Mar/.test(h.address))h.address="Av. Coronel Teixeira, 1000 · Ponta Negra · Manaus (AM) (endereço de exemplo)";if(!h.city)h.city='Manaus';if(!h.wifi||h.wifi==='4Estacoes_Hospedes')h.wifi='Tatuyu_Hospedes';
    if(!h.attractions||h.attractions.some(x=>/Farol|Museu do Mar/.test(x.name)))h.attractions=[{"cat": "Cultura", "dist": "20 min de carro", "name": "Teatro Amazonas", "x": 20, "y": 24}, {"cat": "Natureza", "dist": "5 min a pé", "name": "Praia da Ponta Negra (Rio Negro)", "x": 70, "y": 22}, {"cat": "Natureza", "dist": "40 min de barco", "name": "Encontro das Águas", "x": 84, "y": 70}, {"cat": "Gastronomia", "dist": "20 min de carro", "name": "Mercado Adolpho Lisboa", "x": 18, "y": 72}, {"cat": "Natureza", "dist": "30 min de carro", "name": "MUSA · Museu da Amazônia", "x": 52, "y": 80}]}
  ['roomTypes','rooms','reservations','tours','tourBookings','packages','orders','requests'].forEach(c=>{if(b[c])for(const k in b[c])b[c][k]=eqTatuyuTxt(b[c][k])});b.__mig4=1}

/* login da equipe: nome.sobrenome@tatuyu.com.br e senha da equipe HMtatuyu@ (atualiza dados já salvos) */
function eqMigrar5(b){if((b.__mig5||0)>=1)return;const h=b.settings&&b.settings.hotel;if(h){if(!h.staffDomain||h.staffDomain==='4estacoes.com.br')h.staffDomain='tatuyu.com.br';if(!h.teamPwHash||h.teamPwHash==='e49da79a2e4dd28dcb87360c58f7ed5562d9c1a8d7ba60b54d78d7e2f31ab899')h.teamPwHash='53c822a1fd791467d7c65607694992cb48ee5af66c7a249c47959f842ceb61a9'}
  const tr=v=>typeof v==='string'?v.toLowerCase().replace('@4estacoes.com.br','@tatuyu.com.br'):v;['users','staff'].forEach(c=>{if(b[c])for(const k in b[c])if(b[c][k]&&b[c][k].email)b[c][k].email=tr(b[c][k].email)});b.__mig5=1}

/* ---------- bater ponto: o próprio colaborador, em qualquer área da equipe ---------- */
const PONTO_SETOR={recepcao:'recepcao',governanca:'governanca',manutencao:'manutencao',cozinha:'aeb',concierge:'concierge',financeiro:'adm',rh:'adm',compras:'compras',marketing:'marketing',gerente:'direcao'};
function pontoFicha(d,me){if(!me)return null;const em=(me.email||'').toLowerCase();return (d.staff||[]).find(s=>s.userId===me.id||(em&&(s.email||'').toLowerCase()===em))||null}
/* registro aberto (sem saída) de hoje ou de ontem (turno da noite), senão o de hoje */
function pontoAtual(d,sid){const t=todayISO(),y=addDays(t,-1);const pt=(d.ponto||[]).filter(p=>p.staffId===sid);
  return pt.find(p=>p.date===t&&p.saida==null)||pt.find(p=>p.date===y&&p.saida==null)||pt.find(p=>p.date===t)||null}
function MeuPonto({claro}){const {d,me}=useApp();const [agora,setAgora]=useState(Date.now());const [conf,setConf]=useState(false);
  useEffect(()=>{const i=setInterval(()=>setAgora(Date.now()),30000);return ()=>clearInterval(i)},[]);
  useEffect(()=>{if(!conf)return;const i=setTimeout(()=>setConf(false),5000);return ()=>clearTimeout(i)},[conf]);
  if(!me||me.role==='hospede')return null;
  const ficha=pontoFicha(d,me);const sid=ficha?ficha.id:'st_'+me.id;const h=pontoAtual(d,sid);
  const n=new Date(agora);const t=todayISO();const minAgora=n.getHours()*60+n.getMinutes();
  const minDesde=p=>{let m=minAgora+(p.date===t?0:1440)-p.entrada;return Math.max(0,m)};
  const dur=m=>Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');
  async function bater(){
    if(!ficha)await safe(Store.set('staff',sid,{id:sid,userId:me.id,name:me.name,email:me.email||'',depto:PONTO_SETOR[me.setor]||(me.role==='superadmin'?'direcao':'adm'),cargo:me.role==='superadmin'?'Administrador(a)':'Colaborador(a)',regime:'Comercial 5x2',turno:'Comercial',active:true,admissao:t}));
    if(!h){await safe(Store.set('ponto','pt_'+sid+'_'+t,{staffId:sid,date:t,entrada:minAgora,saida:null,por:'proprio'}));audit(me,'Bateu o ponto: entrada às '+hhmm(minAgora));toast('Entrada registrada às '+hhmm(minAgora)+'. Bom trabalho!')}
    else if(h.saida==null){if(!conf){setConf(true);return}setConf(false);const s=minAgora+(h.date===t?0:1440);await safe(Store.update('ponto',h.id,{saida:s<h.entrada?s+1440:s}));audit(me,'Bateu o ponto: saída às '+hhmm(minAgora));toast('Saída registrada às '+hhmm(minAgora)+'. Até a próxima!')}}
  const fechado=h&&h.saida!=null;const trab=h&&h.saida==null;
  const txt=!h?'Você ainda não bateu o ponto hoje':trab?'Entrada '+hhmm(h.entrada)+' · trabalhando há '+dur(minDesde(h)):'Entrada '+hhmm(h.entrada)+' → saída '+hhmm(h.saida)+' · '+dur(h.saida-h.entrada);
  return html`<div className=${'meu-ponto'+(claro?' claro':'')+(trab?' on':'')} role="group" aria-label="Bater ponto">
    <span className="mp-ico"><${Icon} n="clock" s=${18}/></span>
    <div className="mp-txt"><b>Ponto · ${hhmm(minAgora)}</b><span className="tiny">${txt}</span></div>
    ${fechado?html`<span className="pill s-ok">Dia fechado</span>`:html`<button className=${'btn btn-sm '+(trab?(conf?'btn-danger':''):'btn-gold')} onClick=${bater}>${!h?'Bater entrada':conf?'Confirmar saída?':'Bater saída'}</button>`}</div>`}
