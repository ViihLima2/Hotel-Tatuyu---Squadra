/* Hotel Tatuyu: assistente virtual (chat em bolha no canto da tela), opções de cartão
   (débito ou crédito em até 6× sem juros) e proteção contra telas travadas.
   O assistente responde na hora com as informações do próprio hotel (horários, lazer,
   cardápio do dia, reservas, pagamento...). Quando não sabe, passa a conversa para a recepção.
   Carregado depois do feedback.js e antes do app.js. */

/* ---------- cartão: débito ou crédito, até 6× sem juros ---------- */
const CARTAO_MAX=6;
const cartaoIni=()=>({tipo:'credito',parcelas:1});
const cartaoLimpo=c=>c?{tipo:c.tipo,parcelas:c.tipo==='debito'?1:(c.parcelas||1),brand:c.brand||null,last4:c.last4||null,asaasId:c.asaasId||null,asaasAmbiente:c.asaasAmbiente||null}:null;
const cartaoFalta=c=>c&&c.asaasModo?'Pague com o cartão na página segura do Asaas antes de confirmar.':'Preencha os dados do cartão para pagar.';
function cartaoTxt(c){if(!c)return 'Cartão';const fim=c.brand&&c.last4?' '+c.brand+' •••• '+c.last4:'';if(c.tipo==='debito')return 'Débito'+fim;const p=c.parcelas||1;return 'Crédito'+fim+(p>1?' em '+p+'× sem juros':' à vista')}
/* bandeira pelo começo do número */
function cartaoBandeira(n){n=(n||'').replace(/\D/g,'');if(!n)return '';
  if(/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n))return 'Elo';
  if(/^606282|^3841/.test(n))return 'Hipercard';if(/^3[47]/.test(n))return 'Amex';
  if(/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n))return 'Mastercard';if(/^4/.test(n))return 'Visa';return 'Cartão'}
/* confere se o número é válido (algoritmo de Luhn) */
function cartaoLuhn(n){n=(n||'').replace(/\D/g,'');if(n.length<13||n.length>19)return false;let s=0,dbl=false;for(let i=n.length-1;i>=0;i--){let x=+n[i];if(dbl){x*=2;if(x>9)x-=9}s+=x;dbl=!dbl}return s%10===0}
function cartaoValidadeOk(v){const m=/^(\d{2})\/(\d{2})$/.exec(v||'');if(!m)return false;const mes=+m[1],ano=2000+(+m[2]);if(mes<1||mes>12)return false;const h=new Date();return ano>h.getFullYear()||(ano===h.getFullYear()&&mes>=h.getMonth()+1)}
/* cartões salvos: só bandeira, 4 últimos números, nome e validade (nunca o número completo nem o CVV) */
const cartaoChave=me=>'tatuyu_cartoes_'+(me&&me.id?me.id:'visitante');
function cartaoSalvos(me){try{return JSON.parse(localStorage.getItem(cartaoChave(me))||'[]')}catch(e){return []}}
function cartaoGuardar(me,c){try{if(!c||!c.salvar||!c.last4||c.cartaoId)return;const l=cartaoSalvos(me);if(l.some(x=>x.last4===c.last4&&x.brand===c.brand&&x.validade===c.validade))return;
  l.unshift({id:uid(),brand:c.brand,last4:c.last4,nome:c.nome,validade:c.validade});localStorage.setItem(cartaoChave(me),JSON.stringify(l.slice(0,5)))}catch(e){}}
const cartaoMascara=v=>{const d=v.replace(/\D/g,'').slice(0,19);return /^3[47]/.test(d)?d.replace(/^(\d{4})(\d{0,6})(\d{0,5}).*/,(m,a,b,c)=>[a,b,c].filter(Boolean).join(' ')):d.replace(/(\d{4})(?=\d)/g,'$1 ')};

/* ---------- Asaas: pagamento de verdade, com o cartão digitado na página segura do Asaas ----------
   O app nunca vê o número do cartão. Ele só pede ao servidor (api/asaas.js) para criar a cobrança,
   abre a página do Asaas e depois pergunta se já foi paga. Sem a chave configurada, fica o modo demonstração. */
let ASAAS_INFO=null,ASAAS_PROM=null;
function asaasSaude(){if(ASAAS_INFO)return Promise.resolve(ASAAS_INFO);if(!ASAAS_PROM)ASAAS_PROM=fetch('api/asaas?acao=saude',{cache:'no-store'}).then(r=>r.ok?r.json():{ok:false}).catch(()=>({ok:false})).then(j=>{ASAAS_INFO=j&&j.ok?j:{ok:false};return ASAAS_INFO});return ASAAS_PROM}
const avisoPag=base=>ASAAS_INFO&&ASAAS_INFO.ok?'Cartão cobrado com segurança pelo Asaas'+(ASAAS_INFO.ambiente!=='producao'?' (ambiente de testes, sem dinheiro de verdade)':'')+'. Pix e pagar no hotel ainda são simulados nesta versão.':base;
asaasSaude();
async function asaasApi(url,op){const r=await fetch(url,op);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.erro||'Não foi possível falar com o Asaas.');return j}

function AsaasPagar({total,v,onChange,info}){const {me}=useApp();const p=v.tipo==='debito'?1:Math.min(CARTAO_MAX,Math.max(1,v.parcelas||1));const chave=v.tipo+'|'+p+'|'+total;
  const temCpf=!!(me&&me.cpf&&cpfValido(me.cpf));const [cli,setCli]=useState({nome:(me&&me.role==='hospede'&&me.name)||'',cpf:''});
  const [st,setSt]=useState({fase:'inicio'});const sRef=useRef(st);sRef.current=st;
  // se mudar o valor, as parcelas ou débito/crédito, a cobrança antiga não vale mais
  useEffect(()=>{if(st.chave&&st.chave!==chave){setSt({fase:'inicio'});onChange(Object.assign({},v,{ok:false,asaasModo:true,asaasId:null}))}},[chave]);
  const verificar=async(manual)=>{const a=sRef.current;if(!a.id)return;try{const j=await asaasApi('api/asaas?acao=status&id='+encodeURIComponent(a.id),{cache:'no-store'});
      if(j.pago){setSt(Object.assign({},a,{fase:'pago'}));onChange(Object.assign({},v,{ok:true,asaasModo:true,asaasId:a.id,asaasAmbiente:info.ambiente,brand:j.bandeira||null,last4:j.final||null,salvar:false,cartaoId:null}))}
      else if(manual)setSt(Object.assign({},a,{aviso:'Ainda não recebemos a confirmação do pagamento. Termine o pagamento na página do Asaas e toque em verificar de novo.'}))}catch(e){if(manual)setSt(Object.assign({},a,{aviso:e.message}))}};
  useEffect(()=>{if(st.fase!=='aguardando')return;const t=setInterval(()=>verificar(false),4000);return()=>clearInterval(t)},[st.fase,st.id]);
  async function abrir(){const c=temCpf?{nome:me.name,cpf:me.cpf,email:me.email,fone:me.phone}:cli;
    if(!temCpf&&(!cpfValido(c.cpf)||c.nome.trim().split(/\s+/).length<2))return setSt({fase:'inicio',aviso:'Preencha o nome completo e um CPF válido de quem vai pagar.'});
    const w=window.open('','_blank');if(w)try{w.document.write('<p style="font:16px system-ui;padding:24px">Abrindo a página segura do Asaas…</p>')}catch(e){}
    setSt({fase:'criando',chave});
    try{const j=await asaasApi('api/asaas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({acao:'cobrar',valor:total,parcelas:p,tipo:v.tipo,descricao:'Hotel Tatuyu',cliente:c})});
      if(w&&!w.closed)w.location.href=j.link;setSt({fase:'aguardando',id:j.id,link:j.link,chave,abriu:!!w})}
    catch(e){if(w&&!w.closed)w.close();setSt({fase:'inicio',aviso:e.message})}}
  return html`<div className="stack tight">
    <div className="note small cartao-aviso"><${Icon} n="shield" s=${16}/><span>Pagamento seguro pelo <b>Asaas</b>: você digita o cartão na página do Asaas, não aqui. O Hotel Tatuyu nunca vê nem guarda o número do cartão.${info.ambiente!=='producao'?' (Ambiente de testes: use os cartões de teste do Asaas.)':''}</span></div>
    ${!temCpf&&st.fase!=='pago'?html`<${Field} label="Nome completo de quem vai pagar" id="as-n"><input id="as-n" value=${cli.nome} onChange=${e=>setCli(Object.assign({},cli,{nome:e.target.value.slice(0,80)}))}/><//>
      <${Field} label="CPF de quem vai pagar" id="as-c"><input id="as-c" inputMode="numeric" maxLength=${14} placeholder="000.000.000-00" value=${cli.cpf} onChange=${e=>setCli(Object.assign({},cli,{cpf:maskCPF(e.target.value)}))}/><//>`:null}
    ${st.fase==='inicio'?html`<button type="button" className="btn btn-gold" style=${{width:"100%",justifyContent:"center"}} onClick=${abrir}><${Icon} n="shield" s=${16}/> Pagar ${money(total)} com segurança pelo Asaas</button>`:null}
    ${st.fase==='criando'?html`<span className="small muted">Preparando o pagamento…</span>`:null}
    ${st.fase==='aguardando'?html`<div className="stack tight"><span className="small">${st.abriu?'Abrimos a página do Asaas em outra aba. Pague lá e volte para cá: a confirmação aparece sozinha.':'Toque no botão abaixo para abrir a página do Asaas.'}</span>
      <div className="row" style=${{gap:8,flexWrap:'wrap'}}><a className="btn btn-sm" href=${st.link} target="_blank" rel="noopener noreferrer">Abrir página do Asaas</a><button type="button" className="btn btn-sm btn-navy" onClick=${()=>verificar(true)}>Já paguei, verificar</button></div></div>`:null}
    ${st.fase==='pago'?html`<span className="small" style=${{color:'var(--s-ok)'}}>✓ Pagamento aprovado pelo Asaas. Agora toque em confirmar para terminar.</span>`:null}
    ${st.aviso&&st.fase!=='pago'?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>${st.aviso}</span>`:null}</div>`}

function CartaoOpcoes({total,v,onChange}){const {me}=useApp();v=v||cartaoIni();const [as,setAs]=useState(ASAAS_INFO);useEffect(()=>{let vivo=true;asaasSaude().then(j=>{if(vivo){setAs(j);if(j.ok)onChange(Object.assign({},v,{ok:false,asaasModo:true}))}});return()=>{vivo=false}},[]);const asOk=!!(as&&as.ok);const p=Math.min(CARTAO_MAX,Math.max(1,v.parcelas||1));const set=o=>onChange(Object.assign({},v,o));
  const [salvos,setSalvos]=useState(()=>cartaoSalvos(me));const [usar,setUsar]=useState(()=>{const s=cartaoSalvos(me);return s[0]?s[0].id:'novo'});
  const [f,setF]=useState({num:'',nome:'',val:'',cvv:'',salvar:true});const [toc,setToc]=useState({});const sf=(k,x)=>setF(Object.assign({},f,{[k]:x}));const tc=k=>()=>setToc(Object.assign({},toc,{[k]:true}));
  const sal=salvos.find(x=>x.id===usar);const dig=f.num.replace(/\D/g,'');const brand=sal?sal.brand:cartaoBandeira(dig);const amex=brand==='Amex';
  const okNum=sal?true:cartaoLuhn(dig);const okNome=sal?true:f.nome.trim().split(/\s+/).filter(Boolean).length>=2;const okVal=sal?cartaoValidadeOk(sal.validade):cartaoValidadeOk(f.val);const okCvv=new RegExp('^\\d{'+(amex?4:3)+'}$').test(f.cvv);
  const ok=okNum&&okNome&&okVal&&okCvv;const last4=sal?sal.last4:dig.slice(-4);const nome=sal?sal.nome:f.nome.trim().toUpperCase();const validade=sal?sal.validade:f.val;
  useEffect(()=>{if(asOk)return;onChange(Object.assign({},v,{ok,brand,last4:ok?last4:'',nome,validade,cartaoId:sal?sal.id:null,salvar:!sal&&f.salvar}))},[ok,brand,last4,nome,validade,usar,f.salvar]);
  function teste(){setUsar('novo');setF({num:'4111 1111 1111 1111',nome:((me&&me.name)||'Hóspede Teste').toUpperCase(),val:'12/30',cvv:'123',salvar:f.salvar});setToc({})}
  function apagar(id){const l=salvos.filter(x=>x.id!==id);try{localStorage.setItem(cartaoChave(me),JSON.stringify(l))}catch(e){}setSalvos(l);if(usar===id)setUsar(l[0]?l[0].id:'novo')}
  const erro=(k,c,msg)=>toc[k]&&!c?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>${msg}</span>`:null;
  return html`<div className="card stack tight cartao-op"><span className="small b">Débito ou crédito?</span>
    <div className="row" style=${{gap:8}}>${[['credito','Crédito'],['debito','Débito']].map(([k,l])=>html`<button type="button" key=${k} className=${'chip'+(v.tipo===k?' on':'')} aria-pressed=${v.tipo===k} onClick=${()=>set({tipo:k,parcelas:k==='debito'?1:p})}>${l}</button>`)}</div>
    ${v.tipo==='credito'?html`<span className="small b">Em quantas vezes? (sem juros)</span>
      <div className="slots parc-grid">${Array.from({length:CARTAO_MAX},(_,i)=>i+1).map(n=>html`<button type="button" key=${n} className=${'slot'+(p===n?' on':'')} onClick=${()=>set({parcelas:n})}>${n}×<i>${money(r2(total/n))}</i></button>`)}</div>
      <span className="tiny muted">${p===1?'À vista: '+money(total):p+'× de '+money(r2(total/p))+' sem juros · total '+money(total)} (valor já com os descontos)</span>`
    :html`<span className="tiny muted">No débito o valor de ${money(total)} sai de uma vez, à vista.</span>`}
    <div className="divider"></div>
    ${asOk?html`<${AsaasPagar} total=${total} v=${v} onChange=${onChange} info=${as}/>`:html`<div className="stack tight">
    <div className="row between nowrap"><span className="small b">Dados do cartão</span><button type="button" className="link tiny" onClick=${teste}>Preencher com cartão de teste</button></div>
    <div className="note small cartao-aviso"><${Icon} n="shield" s=${16}/><span>Ambiente de demonstração: nada é cobrado. Use um cartão de teste, nunca um cartão de verdade. O app não guarda o número completo nem o CVV.</span></div>
    <div className=${'cartao-vis'+(brand==='Mastercard'?' mc':brand==='Elo'?' elo':brand==='Amex'?' amex':'')} aria-hidden="true"><div className="row between"><span className="cv-chip"></span><b>${brand||'Cartão'}</b></div>
      <span className="cv-num">${sal?'•••• •••• •••• '+sal.last4:(cartaoMascara(f.num)||'•••• •••• •••• ••••')}</span>
      <div className="row between"><span className="cv-nome">${nome||'NOME IMPRESSO'}</span><span className="cv-val">${validade||'MM/AA'}</span></div></div>
    ${salvos.length?html`<div className="stack tight">${salvos.map(c=>html`<label key=${c.id} className=${'pay-opt'+(usar===c.id?' on':'')}><input type="radio" name="cartao-salvo" checked=${usar===c.id} onChange=${()=>{setUsar(c.id);sf('cvv','')}}/><span className="grow stack tight" style=${{gap:0}}><span className="b">${c.brand} •••• ${c.last4}</span><span className="tiny muted">${c.nome} · validade ${c.validade}${cartaoValidadeOk(c.validade)?'':' (vencido)'}</span></span><button type="button" className="icon-btn sm" aria-label=${'Apagar cartão final '+c.last4} onClick=${e=>{e.preventDefault();apagar(c.id)}}><${Icon} n="x" s=${14}/></button></label>`)}
      <label className=${'pay-opt'+(usar==='novo'?' on':'')}><input type="radio" name="cartao-salvo" checked=${usar==='novo'} onChange=${()=>setUsar('novo')}/><span className="b grow">Usar outro cartão</span></label></div>`:null}
    ${!sal?html`<${Field} label="Número do cartão" id="ct-n"><input id="ct-n" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value=${f.num} onChange=${e=>sf('num',cartaoMascara(e.target.value))} onBlur=${tc('num')}/><//>${erro('num',okNum,dig.length<13?'Digite o número completo do cartão.':'Número de cartão inválido. Confira os números.')}
      <${Field} label="Nome impresso no cartão" id="ct-o"><input id="ct-o" autoComplete="off" placeholder="Como está escrito no cartão" value=${f.nome} onChange=${e=>sf('nome',e.target.value.replace(/[^A-Za-zÀ-ú\s]/g,'').slice(0,40))} onBlur=${tc('nome')}/><//>${erro('nome',okNome,'Escreva o nome e o sobrenome.')}
      <div className="fin-campos"><div className="stack tight"><${Field} label="Validade" id="ct-v"><input id="ct-v" inputMode="numeric" autoComplete="off" placeholder="MM/AA" value=${f.val} onChange=${e=>{const d=e.target.value.replace(/\D/g,'').slice(0,4);sf('val',d.length>2?d.slice(0,2)+'/'+d.slice(2):d)}} onBlur=${tc('val')}/><//>${erro('val',okVal,'Validade inválida ou cartão vencido.')}</div>
        <div className="stack tight"><${Field} label=${'CVV ('+(amex?4:3)+' números)'} id="ct-c"><${PwInput} oque="CVV" id="ct-c" inputMode="numeric" autoComplete="off" placeholder=${amex?'0000':'000'} value=${f.cvv} onChange=${e=>sf('cvv',e.target.value.replace(/\D/g,'').slice(0,amex?4:3))} onBlur=${tc('cvv')}/><//>${erro('cvv',okCvv,'Digite o CVV que fica atrás do cartão.')}</div></div>
      <label className="check small"><input type="checkbox" checked=${f.salvar} onChange=${e=>sf('salvar',e.target.checked)}/>Salvar este cartão para as próximas compras (só o final ${dig.length>=4?dig.slice(-4):'do número'} fica salvo)</label>`
    :html`<${Field} label=${'CVV do cartão final '+sal.last4} id="ct-c2"><${PwInput} oque="CVV" id="ct-c2" inputMode="numeric" autoComplete="off" placeholder=${amex?'0000':'000'} value=${f.cvv} onChange=${e=>sf('cvv',e.target.value.replace(/\D/g,'').slice(0,amex?4:3))} onBlur=${tc('cvv')}/><//>${erro('cvv',okCvv,'Digite o CVV que fica atrás do cartão.')}${!okVal?html`<span className="tiny" style=${{color:'var(--s-sujo)'}}>Este cartão está vencido. Use outro cartão.</span>`:null}`}
    ${ok?html`<span className="tiny" style=${{color:'var(--s-ok)'}}>✓ Cartão ${brand} final ${last4} pronto para pagar.</span>`:null}</div>`}</div>`}

/* ---------- "Como funciona": janela aberta pelo botão do início e pelo menu ----------
   Se existir o arquivo img/como-funciona.mp4, toca o vídeo. Enquanto não existir,
   mostra um passo a passo do app em 4 telas. */
const CF_PASSOS=[
 ['cal','1. Reserve','Escolha as datas, veja o preço e as vagas de cada quarto, personalize o quarto se quiser e pague com Pix, cartão (até 6× sem juros) ou na chegada.'],
 ['user','2. Faça o check-in digital','Antes de chegar, envie o documento e os dados dos acompanhantes pelo app. Nada de fila na recepção.'],
 ['nfc','3. Abra o quarto pelo celular','Quando o quarto estiver pronto, a chave digital libera no app. Ela também abre a academia, a piscina e o elevador.'],
 ['cloche','4. Peça e aproveite','Room service, spa, bares, passeios e área kids pelo app. Ficou com dúvida? Toque no botão redondo do canto e fale com o assistente.']];
const CF_VIDEO='https://hotel-tatuyu-video2.vercel.app/como-funciona.mp4';
function ComoFunciona({onClose}){const [i,setI]=useState(0);const [pausa,setPausa]=useState(false);const [falhou,setFalhou]=useState(false);const vref=useRef(null);
  const [leg,setLeg]=useState(()=>{try{return localStorage.getItem('tatuyu_legenda')!=='off'}catch(e){return true}});const [lang,setLang]=useState(iaLang());
  useEffect(()=>{const t=setInterval(()=>{const l=iaLang();if(l!==lang)setLang(l)},700);return()=>clearInterval(t)},[lang]);
  useEffect(()=>{try{localStorage.setItem('tatuyu_legenda',leg?'on':'off')}catch(e){}const v=vref.current;if(!v)return;const aplica=()=>{for(const tr of v.textTracks){tr.mode=leg&&tr.language===lang?'showing':'disabled'}};aplica();v.textTracks.onaddtrack=aplica;const t=setTimeout(aplica,400);return()=>clearTimeout(t)},[leg,lang]);
  const boxRef=useRef(null);const [tocando,setTocando]=useState(false);const [mudo,setMudo]=useState(false);const [cur,setCur]=useState(0);const [dur,setDur]=useState(0);const [ativo,setAtivo]=useState(true);const [tela,setTela]=useState(false);const tmr=useRef(null);
  const acorda=()=>{setAtivo(true);clearTimeout(tmr.current);tmr.current=setTimeout(()=>setAtivo(false),2500)};
  useEffect(()=>{const v=vref.current;if(!v)return;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;setMudo(true);v.play().catch(()=>{})});acorda();const fs=()=>setTela(!!(document.fullscreenElement||document.webkitFullscreenElement));document.addEventListener('fullscreenchange',fs);document.addEventListener('webkitfullscreenchange',fs);return()=>{clearTimeout(tmr.current);document.removeEventListener('fullscreenchange',fs);document.removeEventListener('webkitfullscreenchange',fs)}},[]);
  const tocar=()=>{const v=vref.current;if(!v)return;if(v.paused)v.play().catch(()=>{});else v.pause();acorda()};
  const somMudo=()=>{const v=vref.current;if(!v)return;v.muted=!v.muted;setMudo(v.muted);acorda()};
  const telaCheia=()=>{const b=boxRef.current,v=vref.current;if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else if(b&&(b.requestFullscreen||b.webkitRequestFullscreen)){(b.requestFullscreen||b.webkitRequestFullscreen).call(b)}else if(v&&v.webkitEnterFullscreen){v.webkitEnterFullscreen()}acorda()};
  const mmss=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
  useEffect(()=>{if(pausa)return;const t=setTimeout(()=>setI((i+1)%CF_PASSOS.length),6000);return()=>clearTimeout(t)},[i,pausa]);
  useEffect(()=>{const f=e=>{if(/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;const k=(e.key||'').toLowerCase();if(k==='c'){setLeg(x=>!x);acorda()}else if(k==='k'||(k===' '&&!/button/i.test(e.target.tagName))){e.preventDefault();tocar()}else if(k==='m'){somMudo()}else if(k==='f'){telaCheia()}};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[]);
  const [ic,tit,txt]=CF_PASSOS[i];
  return xPortal(html`<${Modal} title="Como funciona o app" wide=${true} onClose=${onClose}>
    ${!falhou?html`<div ref=${boxRef} className=${'cf-player'+((ativo||!tocando)?' mostra':' some')+(tela?' cheia':'')} onMouseMove=${acorda} onTouchStart=${acorda} onMouseLeave=${()=>{if(tocando)setAtivo(false)}}>
      <video ref=${vref} className="cf-video" autoPlay playsInline preload="auto" crossOrigin="anonymous" onClick=${tocar} onPlay=${()=>{setTocando(true);acorda()}} onPause=${()=>{setTocando(false);setAtivo(true)}} onTimeUpdate=${e=>setCur(e.target.currentTime)} onLoadedMetadata=${e=>setDur(e.target.duration)} onVolumeChange=${e=>setMudo(e.target.muted)}><source src=${CF_VIDEO} type="video/mp4"/><source src="img/como-funciona.mp4" type="video/mp4" onError=${()=>setFalhou(true)}/>${[['pt','Português'],['en','English'],['es','Español']].map(([l,n])=>html`<track key=${l} kind="subtitles" srcLang=${l} label=${n} src=${'js/legenda-'+l+'.vtt'} default=${l===lang&&leg}/>`)}</video>
      <div className="cf-bar" onClick=${e=>e.stopPropagation()}>
        <input className="cf-prog" type="range" min="0" max=${dur||0} step="0.1" value=${cur} aria-label="Posição do vídeo" style=${{'--p':(dur?cur/dur*100:0)+'%'}} onInput=${e=>{const v=vref.current;if(v){v.currentTime=+e.target.value;setCur(+e.target.value)}acorda()}}/>
        <div className="cf-ctrl">
          <button type="button" className="cf-ic" aria-label=${tocando?'Pausar (K)':'Reproduzir (K)'} title=${tocando?'Pausar (K)':'Reproduzir (K)'} onClick=${tocar}><${Icon} n=${tocando?'pause':'play'} s=${18}/></button>
          <span className="cf-tempo">${mmss(cur)} / ${mmss(dur)}</span>
          <span style=${{flex:1}}></span>
          <button type="button" className="cf-ic" aria-label=${mudo?'Ativar som (M)':'Desativar som (M)'} title=${mudo?'Ativar som (M)':'Desativar som (M)'} onClick=${somMudo}><${Icon} n=${mudo?'mute':'vol'} s=${18}/></button>
          <button type="button" className=${'cf-ic cf-cc'+(leg?' on':'')} aria-pressed=${leg} aria-label=${leg?'Desativar legendas (C)':'Ativar legendas (C)'} title=${leg?'Desativar legendas (C)':'Ativar legendas (C)'} onClick=${()=>{setLeg(!leg);acorda()}}>CC</button>
          <button type="button" className="cf-ic" aria-label=${tela?'Sair da tela cheia (F)':'Tela cheia (F)'} title=${tela?'Sair da tela cheia (F)':'Tela cheia (F)'} onClick=${telaCheia}><${Icon} n=${tela?'fullout':'full'} s=${18}/></button>
        </div></div>
      ${!tocando?html`<button type="button" className="cf-big" aria-label="Reproduzir" onClick=${tocar}><${Icon} n="play" s=${30}/></button>`:null}</div>`:html`<div className="note small"><${Icon} n="shield" s=${16}/><span>Não foi possível carregar o vídeo agora. Veja o passo a passo abaixo.</span></div>`}
    <div className="cf-tour" onMouseEnter=${()=>setPausa(true)} onMouseLeave=${()=>setPausa(false)}>
      <div className="cf-ic"><${Icon} n=${ic} s=${34}/></div>
      <div className="stack tight" style=${{gap:6}}><h3 style=${{margin:0}}>${tit}</h3><p className="small" style=${{margin:0,color:'var(--fg2)'}}>${txt}</p></div>
      <div className="row between nowrap" style=${{marginTop:'auto'}}>
        <button type="button" className="btn btn-sm" disabled=${i===0} onClick=${()=>setI(i-1)}>Anterior</button>
        <div className="cf-dots" role="tablist" aria-label="Passos">${CF_PASSOS.map((p,k)=>html`<button type="button" key=${k} role="tab" aria-selected=${k===i} aria-label=${p[1]} className=${k===i?'on':''} onClick=${()=>setI(k)}></button>`)}</div>
        ${i<CF_PASSOS.length-1?html`<button type="button" className="btn btn-sm btn-gold" onClick=${()=>setI(i+1)}>Próximo</button>`:html`<button type="button" className="btn btn-sm btn-gold" onClick=${onClose}>Começar</button>`}</div></div>
    <span className="tiny muted">Assista ao vídeo ou veja o passo a passo acima.</span><//>`)}

/* ---------- se uma tela der erro, mostra um aviso em vez de travar ---------- */
class ErroLimite extends React.Component{
  constructor(p){super(p);this.state={erro:null}}
  static getDerivedStateFromError(e){return {erro:e}}
  componentDidCatch(e,info){try{localStorage.setItem('tatuyu_ultimo_erro',JSON.stringify({msg:String(e&&e.message||e),pilha:String(info&&info.componentStack||'').slice(0,1500),em:new Date().toISOString(),url:location.hash}))}catch(x){}try{console.error('Tela com erro:',e)}catch(x){}}
  render(){if(!this.state.erro)return this.props.children;
    return html`<div className="erro-tela"><div className="card stack" style=${{maxWidth:440,textAlign:'center',alignItems:'center'}}><div className="logo">T</div><h2>Ops, esta tela teve um problema</h2><p className="small muted">Seus dados estão salvos. Toque abaixo para continuar de onde parou.</p>
      <div className="row" style=${{gap:8,justifyContent:'center'}}><button className="btn btn-gold" onClick=${()=>{this.setState({erro:null})}}>Tentar de novo</button><button className="btn" onClick=${()=>{location.hash='';location.reload()}}>Voltar ao início</button></div></div></div>`}}

/* ---------- assistente virtual ---------- */
const iaNorm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ');
/* idioma da resposta: o mesmo escolhido no site (PT, EN ou ES) */
function iaLang(){try{const l=(localStorage.getItem('tatuyu_lang')||'pt').slice(0,2);return l==='en'||l==='es'?l:'pt'}catch(e){return 'pt'}}
const iaT=(pt,en,es)=>{const l=iaLang();return l==='en'?(en||pt):l==='es'?(es||en||pt):pt};
const IA_SUGESTOES=['Quero fazer uma reserva','Preço dos quartos','Horário do café','Senha do Wi-Fi','Check-in e check-out','Cardápio de hoje','Piscinas e spa','Formas de pagamento','Minha reserva','Falar com a recepção'];

/* palavras de cada assunto (sem acento, em PT, EN e ES). Quanto mais palavras batem, mais certo o assunto. */
const IA_INT=[
 ['reservar',['reservar','fazer reserva','fazer uma reserva','quero reserv','nova reserva','como reserv','reservo','hospedar','me hospedar','ficar no hotel','disponib','vaga','vagas','datas livres','book','booking','reserve','make a reservation','reservation','hacer una reserva','reservacion']],
 ['precos',['preco','precos','valor','valores','quanto custa','quanto e','quanto fica','diaria','diarias','tarifa','barato','caro','orcamento','price','prices','cost','how much','rate','precio','cuanto cuesta','tarifa']],
 ['quartos',['quarto','quartos','suite','suites','acomodac','cama','camas','apartamento','tipos de quarto','room','rooms','bed','habitacion','habitaciones']],
 ['minha',['minha reserva','minhas reservas','meu quarto','minha estadia','status da reserva','codigo da reserva','my booking','my reservation','my room','mi reserva']],
 ['cancelar',['cancel','desist','reembols','estorno','refund','devolu']],
 ['alterar',['alterar','mudar a data','trocar a data','remarcar','mudar reserva','change date','reschedule','cambiar fecha']],
 ['checkin',['check in','checkin','check out','checkout','entrada','saida','chegada','chegar','horario de entrada','horario de saida','arrival','departure','llegada','salida']],
 ['late',['late','sair mais tarde','ficar mais tempo','sair depois','early check','chegar cedo','entrar mais cedo']],
 ['wifi',['wifi','wi fi','internet','rede','senha','password','contrasena']],
 ['cafe',['cafe da manha','cafe','manha','breakfast','desayuno']],
 ['restaurante',['cardapio','almoco','jantar','comida','comer','restaurante','restaurantes','menu','prato','pratos','fome','refeic','lunch','dinner','food','eat','almuerzo','cena','comida']],
 ['roomservice',['room service','servico de quarto','pedir comida','pedido','pedidos','lanche','delivery','entregar no quarto']],
 ['piscina',['piscina','piscinas','nadar','agua','pool','swim','natacion']],
 ['spa',['spa','massagem','sauna','relax','estetica','massage']],
 ['academia',['academia','gym','treino','treinar','musculacao','personal','esteira','fitness','gimnasio']],
 ['bar',['bar','bares','drink','drinks','bebida','bebidas','lounge','caipirinha','cerveja','vinho','coquetel','cocktail','beer','wine']],
 ['kids',['crianca','criancas','kids','area kids','kids club','filho','filha','filhos','bebe','recreacao','monitor','infantil','children','child','nino','ninos']],
 ['passeio',['passeio','passeios','tour','tours','barco','encontro das aguas','excursao','trilha','floresta','boto','city tour','o que fazer','fazer em manaus','turismo','turistic','conhecer','visitar','amazonia','paseo','excursion']],
 ['lazer',['lazer','fazer no hotel','atividade','atividades','diversao','o que tem no hotel','estrutura','leisure','activities','ocio']],
 ['pagamento',['pagamento','pagar','pix','cartao','parcel','credito','debito','vezes','juros','payment','pay','card','installment','pago','tarjeta','cuotas']],
 ['local',['endereco','onde fica','localizacao','como chegar','mapa','perto','distancia','address','where','location','direccion','donde']],
 ['transfer',['transfer','taxi','uber','transporte','buscar no aeroporto','aeroporto','do aeroporto','carro','motorista','airport']],
 ['estacionamento',['estacionamento','estacionar','vaga de carro','valet','garagem','parking']],
 ['pet',['pet','pets','cachorro','cao','gato','animal','dog','cat','mascota']],
 ['pontos',['ponto','pontos','clube','fidelidade','desconto','cupom','promoc','oferta','ofertas','pacote','pacotes','promo','discount','coupon','points']],
 ['acessivel',['acessivel','acessibilidade','cadeira de rodas','deficien','mobilidade','wheelchair','accessible','accesible']],
 ['regras',['regra','regras','silencio','fumar','proibido','barulho','festa','festas','som alto','visita','visitas','rules','smoke','party']],
 ['contato',['telefone','whatsapp','email','e mail','contato','ligar','phone','contact']],
 ['comodidade',['ar condicionado','ar-condicionado','frigobar','cofre','secador','toalha','toalhas','tomada','220v','110v','voltagem','tv','smart tv','televisao','netflix','banheira','hidromassagem','jacuzzi','roupao','ferro de passar','berco','travesseiro','cobertor','amenities','o que tem no quarto','minibar','hair dryer','safe','towel','bathtub']],
 ['lavanderia',['lavanderia','lavar roupa','passar roupa','laundry','lavanderia']],
 ['moeda',['dolar','dolares','euro','euros','moeda','cambio','dollar','currency']],
 ['tchau',['tchau','ate mais','ate logo','bye','adios','falou']],
 ['recepcao',['recepcao','atendente','humano','pessoa real','falar com alguem','falar com uma pessoa','gerente','reception','human','agent','recepcion']],
 ['ola',['oi','ola','bom dia','boa tarde','boa noite','hello','hi','hey','hola','buenas','e ai','tudo bem']],
 ['obrigado',['obrigad','valeu','agradec','thanks','thank you','gracias','show','perfeito','otimo']],
 ['ajuda',['ajuda','help','o que voce faz','o que sabe','duvida','ayuda']],
 ['comousar',['como funciona o app','como funciona o site','como usar o app','como usar o site','como uso o app','tutorial','passo a passo','video','how does the app work','how to use']]];
const IA_SEGUE=['como faco','como faz','como','e ai','e agora','onde','quanto','qual','quais','sim','quero','pode','ok','claro','isso','me ajuda','e o preco','e o valor','yes','how','si'];

const IA_ROT={reservar:['Como reservar','How to book','Cómo reservar'],precos:['Preços','Prices','Precios'],quartos:['Quartos','Rooms','Habitaciones'],minha:['Sua reserva','Your booking','Tu reserva'],cancelar:['Cancelamento','Cancellation','Cancelación'],alterar:['Mudar datas','Change dates','Cambiar fechas'],checkin:['Check-in e check-out','Check-in and check-out','Check-in y check-out'],late:['Horário especial','Early/late','Horario especial'],wifi:['Wi-Fi','Wi-Fi','Wi-Fi'],cafe:['Café da manhã','Breakfast','Desayuno'],restaurante:['Restaurantes','Restaurants','Restaurantes'],roomservice:['Room service','Room service','Room service'],piscina:['Piscinas','Pools','Piscinas'],spa:['Spa','Spa','Spa'],academia:['Academia','Gym','Gimnasio'],bar:['Bares','Bars','Bares'],kids:['Crianças','Kids','Niños'],passeio:['Passeios','Tours','Paseos'],lazer:['Lazer','Leisure','Ocio'],pagamento:['Pagamento','Payment','Pago'],local:['Localização','Location','Ubicación'],transfer:['Transporte','Transport','Transporte'],estacionamento:['Estacionamento','Parking','Estacionamiento'],pet:['Pets','Pets','Mascotas'],pontos:['Clube e promoções','Club and offers','Club y ofertas'],acessivel:['Acessibilidade','Accessibility','Accesibilidad'],regras:['Regras','Rules','Reglas'],contato:['Contato','Contact','Contacto'],comousar:['Como funciona','How it works','Cómo funciona'],onde:['Onde fica no app','Where in the app','Dónde está'],comodidade:['No quarto','In the room','En la habitación'],lavanderia:['Lavanderia','Laundry','Lavandería'],moeda:['Moeda','Currency','Moneda']};
function iaPontua(q){const res=[];IA_INT.forEach(([id,ws],ordem)=>{let p=0;ws.forEach(w=>{if(q.includes(' '+w+' ')||(w.length>=5&&q.includes(' '+w)))p+=w.includes(' ')?2:1});if(p)res.push([id,p,ordem])});return res.sort((a,b)=>b[1]-a[1]||a[2]-b[2])}

/* procura nomes do próprio hotel na pergunta: quartos, pratos, passeios */
function iaAcha(q,d){const pal=n=>iaNorm(n).split(' ').filter(w=>w.length>3&&!['quarto','suite','com','para','molho','tatuyu','hotel','piscina','adulto','infantil','familia','vista','restaurante','duplo','cafe','lounge','quartos'].includes(w));
  const bate=n=>{const ws=pal(n);if(!ws.length)return 0;const h=ws.filter(w=>q.includes(' '+w)).length;return h/ws.length>=0.5&&h>=1?h:0};
  let best=null;const ve=(tipo,obj,nome)=>{const s=bate(nome);if(s&&(!best||s>best.s))best={tipo,obj,s}};
  (d.roomTypes||[]).forEach(t=>ve('quarto',t,t.name));(d.tours||[]).forEach(t=>ve('passeio',t,t.name));(d.menu||[]).forEach(m=>ve('prato',m,m.name));
  try{RESTAURANTES.forEach(r=>ve('rest',r,r.nome));BARES.forEach(b=>ve('bar',b,b.nome));PISCINAS.forEach(p=>ve('pisc',p,p.nome))}catch(e){}
  return best}

function iaPrecoMin(d){const v=(d.roomTypes||[]).flatMap(x=>Object.values(x.prices||{})).filter(n=>+n>0);return v.length?Math.min(...v):0}
const iaPrecoTipo=t=>{const v=Object.values(t.prices||{}).filter(n=>+n>0);return v.length?Math.min(...v):0};

/* resposta: {t: texto, b: [[rótulo, ação]]}. ação: 'reservar' | 'estadia' | 'lazer:<id>' | 'recepcao' | 'pedidos' | 'explorar' */
function iaResposta(id,{d,me,settings,txt}){const S=settings||{};const est=me&&me.role==='hospede'&&typeof minhaEstadia==='function'?minhaEstadia(d,me):null;const logado=me&&me.role==='hospede';
  const min=iaPrecoMin(d);const R=(t,b)=>({t,b:b||[]});
  const bReservar=[[iaT('Ver quartos e reservar','See rooms and book','Ver habitaciones y reservar'),'reservar']];
  switch(id){
  case 'reservar':return R(iaT(
    'É fácil reservar:\n1. Toque em "Ver quartos e reservar" abaixo (ou em Reservar, no topo).\n2. Escolha as datas de chegada e saída e quantas pessoas vão.\n3. Escolha o quarto: aparecem o preço e as vagas.\n4. Se quiser, personalize o quarto (frigobar, canais de TV, roupa de cama).\n5. Pague com Pix (com desconto), cartão de crédito em até 6× sem juros, débito, ou na chegada.'+(min?'\n\nAs diárias começam em '+money(min)+'.':'')+(logado?'':'\n\nVocê vai precisar entrar ou criar sua conta de hóspede (é rápido).'),
    'Booking is easy:\n1. Tap "See rooms and book" below (or Book, at the top).\n2. Pick your arrival and departure dates and how many guests.\n3. Choose a room: price and availability are shown.\n4. Optionally customize the room (minibar, TV channels, bedding).\n5. Pay by Pix (with a discount), credit card in up to 6 interest-free installments, debit, or on arrival.'+(min?'\n\nNightly rates start at '+money(min)+'.':'')+(logado?'':'\n\nYou will need to sign in or create a guest account (it is quick).'),
    'Reservar es fácil:\n1. Toca "Ver habitaciones y reservar" abajo.\n2. Elige las fechas y cuántas personas.\n3. Elige la habitación: verás el precio y la disponibilidad.\n4. Si quieres, personaliza la habitación.\n5. Paga con Pix, tarjeta de crédito hasta 6 cuotas sin intereses, débito o al llegar.'+(min?'\n\nDesde '+money(min)+' por noche.':'')),bReservar);
  case 'precos':case 'quartos':{const nP=+((' '+iaNorm(txt||'')+' ').match(/ (\d{1,2}) (pessoas?|hospedes?|people|guests?|personas?|adultos?) /)||[])[1]||0;const tys=(d.roomTypes||[]).filter(t=>!nP||(t.capacity||2)>=nP).slice().sort((a,b)=>iaPrecoTipo(a)-iaPrecoTipo(b));
    if(nP&&!tys.length)return R(iaT('Nenhum quarto comporta '+nP+' pessoas. Para grupos grandes, dá para reservar mais de um quarto.','No single room fits '+nP+' guests; you can book more than one room.','Ninguna habitación es para '+nP+' personas.'),bReservar);
    const lista=tys.map(t=>'• '+t.name+' (até '+(t.capacity||2)+' pessoa'+((t.capacity||2)>1?'s':'')+'): a partir de '+money(iaPrecoTipo(t))).join('\n');
    return R(iaT((nP?'Quartos para '+nP+' pessoa'+(nP>1?'s':'')+' ou mais':'Nossos quartos e diárias')+' (o preço muda com a temporada e as datas):\n'+lista+'\n\nPix tem '+(S.pixDiscount||5)+'% de desconto, e às vezes há promoções que já entram sozinhas no total.',
      'Our rooms and nightly rates (prices vary by season and dates):\n'+lista.replace(/até (\d+) pessoas?/g,'up to $1 guests').replace(/a partir de/g,'from')+'\n\nPix gets a '+(S.pixDiscount||5)+'% discount, and promotions are applied automatically.',
      'Nuestras habitaciones (el precio cambia según la temporada):\n'+lista.replace(/até (\d+) pessoas?/g,'hasta $1 personas').replace(/a partir de/g,'desde')),bReservar)}
  case 'minha':if(!logado)return R(iaT('Para eu ver sua reserva, entre na sua conta de hóspede: botão "Minha reserva", no topo do site.','To see your booking, sign in to your guest account: "My booking" button at the top.','Para ver tu reserva, entra en tu cuenta de huésped: botón "Mi reserva" arriba.'),[[iaT('Entrar','Sign in','Entrar'),'estadia']]);
    if(!est)return R(iaT('Não achei nenhuma reserva ativa na sua conta. Quer fazer uma agora?','I could not find an active booking on your account. Want to make one now?','No encontré ninguna reserva activa. ¿Quieres hacer una?'),bReservar);
    return R(iaT('Sua reserva '+est.code+': '+(est.typeName||'quarto')+' '+(est.roomNumber||'')+', de '+fdate(est.checkin)+' a '+fdate(est.checkout)+' · '+(est.status==='hospedado'?'você está hospedado':'confirmada')+'.\nNa aba Estadia você faz o check-in digital, vê o voucher e abre o quarto pelo celular.',
      'Your booking '+est.code+': '+(est.typeName||'room')+' '+(est.roomNumber||'')+', '+fdate(est.checkin)+' to '+fdate(est.checkout)+' · '+(est.status==='hospedado'?'checked in':'confirmed')+'.\nIn the Stay tab you can do digital check-in, see the voucher and open your room with your phone.'),[[iaT('Abrir minha estadia','Open my stay','Abrir mi estadía'),'estadia']]);
  case 'cancelar':return R(iaT((S.cancelPolicy||'Cancelamento grátis até 48h antes do check-in. Depois disso, é cobrada 1 diária.')+'\n\nComo cancelar: app → Estadia → "Cancelar esta reserva". Se tiver mais de uma, em "Outras reservas" cada uma tem o seu botão Cancelar. O estorno volta pela mesma forma de pagamento.',
      'Free cancellation up to 48 hours before check-in; after that, 1 night is charged.\n\nHow to cancel: app → Stay → "Cancel this booking". If you have more than one, each one under "Other bookings" has its own Cancel button.','Cancelación gratis hasta 48 h antes del check-in; después se cobra 1 noche.\n\nPara cancelar: app → Estadía → "Cancelar esta reserva".'),[[iaT('Ir para minhas reservas','Go to my bookings','Ir a mis reservas'),'estadia']]);
  case 'alterar':return R(iaT('Para mudar as datas, o jeito mais rápido é falar com a recepção: ela confere as vagas e troca para você. Se estiver no prazo de 48h, também dá para cancelar sem custo e reservar de novo.','To change dates, the quickest way is to ask reception: they check availability and change it for you.','Para cambiar fechas, lo más rápido es hablar con la recepción.'),[[iaT('Falar com a recepção','Talk to reception','Hablar con la recepción'),'recepcao']]);
  case 'checkin':return R(iaT('Check-in a partir das '+(S.checkinTime||'14:00')+' e check-out até as '+(S.checkoutTime||'12:00')+'.\nFaça o check-in digital pelo app antes de chegar (documento e acompanhantes): quando o quarto estiver pronto, a chave digital libera no seu celular. O check-out também pode ser feito pelo app.',
      'Check-in from '+(S.checkinTime||'14:00')+', check-out by '+(S.checkoutTime||'12:00')+'.\nDo the digital check-in in the app before arriving: when the room is ready, your digital key unlocks on your phone. Check-out can also be done in the app.','Check-in desde las '+(S.checkinTime||'14:00')+' y check-out hasta las '+(S.checkoutTime||'12:00')+'. Puedes hacer el check-in digital por la app.'));
  case 'late':return R(iaT('Late check-out e early check-in dependem da ocupação do dia. Quer que eu peça para a recepção ver isso para você?','Late check-out and early check-in depend on occupancy. Want me to ask reception for you?','El late check-out depende de la ocupación. ¿Quieres que lo pida a la recepción?'),[[iaT('Sim, pedir à recepção','Yes, ask reception','Sí, pedir a la recepción'),'recepcao']]);
  case 'wifi':return R(iaT('Wi-Fi grátis em todo o hotel.\nRede: Tatuyu-Hospedes\nSenha: amazonia2026','Free Wi-Fi throughout the hotel.\nNetwork: Tatuyu-Hospedes\nPassword: amazonia2026','Wi-Fi gratis en todo el hotel.\nRed: Tatuyu-Hospedes\nContraseña: amazonia2026'));
  case 'cafe':return R(iaT('O café da manhã é no Café Tatuyu, todos os dias, das 6h30 às 10h30, e já vem incluso na diária. Tem frutas da região, tapioca, pães, bolos, ovos e sucos.','Breakfast is served at Café Tatuyu every day, 6:30 to 10:30 am, and is included in the rate.','El desayuno es en el Café Tatuyu, de 6:30 a 10:30, incluido en la tarifa.'),[[iaT('Ver cardápio','See menu','Ver menú'),'lazer:restaurante']]);
  case 'restaurante':{let out=iaT('Temos 2 restaurantes, e o cardápio muda todo dia, sempre com opções vegetarianas. Hoje tem:','We have 2 restaurants and the menu changes daily. Today:','Tenemos 2 restaurantes y el menú cambia cada día. Hoy:');
    try{RESTAURANTES.forEach(r=>{out+='\n\n'+r.nome+':';r.servicos.forEach(([s,h])=>{const it=cardDoDia(r.id,s,todayISO()).flatMap(([sec,its])=>its.slice(0,1)).slice(0,3).join(', ');out+='\n• '+s+' ('+h+')'+(it?': '+it+'…':'')})})}catch(e){}
    return R(out,[[iaT('Ver cardápio completo','See full menu','Ver menú completo'),'lazer:restaurante']])}
  case 'roomservice':return R(iaT('Room service pelo app: aba Pedidos → escolha os pratos → pague na conta do quarto, Pix, cartão ou pontos. Você acompanha cada etapa do pedido com o horário.','Room service in the app: Orders tab → pick dishes → pay on your room bill, Pix, card or points. You can track each step.','Room service por la app: pestaña Pedidos → elige los platos → paga.'),[[iaT('Fazer um pedido','Place an order','Hacer un pedido'),'pedidos']]);
  case 'piscina':{let out=iaT('As piscinas abrem todos os dias, das 6h à meia-noite. Salva-vidas das 8h às 20h; crianças só com um adulto. As toalhas de piscina são entregues no local, e a hidromassagem e as infantis são aquecidas.','Our pools are open daily from 6 am to midnight. Lifeguard 8 am–8 pm; children only with an adult.','Piscinas abiertas todos los días de 6 a 24 h.');
    try{out+='\n'+PISCINAS.map(p=>'• '+p.nome+': '+p.prof).join('\n')}catch(e){}return R(out,[[iaT('Ver piscinas','See pools','Ver piscinas'),'lazer:piscina']])}
  case 'spa':{const lst=typeof SPA_SERV!=='undefined'?SPA_SERV.map(([n,du,p])=>'• '+n+' ('+du+'): '+money(p)).join('\n'):'';return R(iaT('O spa abre das 9h às 21h. Você agenda o horário pelo app e o valor vai para a conta do quarto.'+(lst?'\n'+lst:''),'The spa is open 9 am–9 pm: massages, sauna and treatments. Book in the app; it goes on your room bill.'+(lst?'\n'+lst:''),'El spa abre de 9 a 21 h. Reserva por la app.'+(lst?'\n'+lst:'')),[[iaT('Agendar spa','Book spa','Reservar spa'),'lazer:spa']])}
  case 'academia':return R(iaT('A academia fica aberta 24 horas (agende o horário, até 10 pessoas por hora). Também dá para agendar um personal trainer: musculação, funcional, corrida ou alongamento, das 6h às 21h, R$ 90 por hora.','The gym is open 24 hours (book a slot). You can also book a personal trainer, 6 am–9 pm, R$ 90 per hour.','El gimnasio abre 24 horas. También puedes reservar un entrenador personal.'),[[iaT('Agendar academia ou personal','Book gym or trainer','Reservar gimnasio'),'lazer:academia']]);
  case 'bar':return R(iaT('Temos 2 bares:\n• Bar da Piscina: das 11h às 19h30. Não precisa agendar, é só ir.\n• Bar Lounge Tatuyu: das 13h às 20h, só para maiores de 18 anos, com reserva da mesa. Tem coquetéis autorais, cervejas, vinhos e petiscos.','We have 2 bars:\n• Pool Bar: 11 am–7:30 pm, no booking needed.\n• Bar Lounge Tatuyu: 1–8 pm, adults only (18+), table booking required.','Tenemos 2 bares: el de la piscina (11 a 19:30 h, sin reserva) y el Lounge (13 a 20 h, solo +18, con reserva).'),[[iaT('Ver menu e reservar','See menu and book','Ver menú y reservar'),'lazer:bar']]);
  case 'kids':return R(iaT('A área kids funciona das 9h às 18h, com monitores, para crianças de 3 a 12 anos, sem custo para hóspedes. Tem também piscinas infantis aquecidas e o Quarto Infantil Família, com beliche.','The kids area runs 9 am–6 pm with staff, ages 3–12, free for guests.','El área infantil funciona de 9 a 18 h, de 3 a 12 años, gratis.'),[[iaT('Cadastrar criança','Register a child','Registrar niño'),'lazer:kids']]);
  case 'passeio':{const ts=(d.tours||[]).filter(x=>x.active&&x.cat!=='transfer').slice(0,6);
    return R(iaT('Passeios e experiências na região'+(ts.length?':\n'+ts.map(x=>'• '+x.name+(x.price?' · '+money(x.price)+' por pessoa':' · grátis')+(x.time?' · saída '+x.time:'')).join('\n'):' (barco, Encontro das Águas, trilhas e mais).')+'\nPara agendar: Explorar → Passeios, escolha o dia e quantas pessoas vão.',
      'Tours and experiences'+(ts.length?':\n'+ts.map(x=>'• '+x.name+(x.price?' · '+money(x.price)+' per person':'')).join('\n'):'.')+'\nTo book: Explore → Tours.'),[[iaT('Ver passeios','See tours','Ver paseos'),'explorar']])}
  case 'lazer':return R(iaT('No hotel você tem: piscinas (6h–24h), spa, academia 24h com personal, 2 restaurantes, 2 bares, área kids e passeios pela Amazônia. Sobre qual quer saber mais?','At the hotel: pools, spa, 24h gym, 2 restaurants, 2 bars, kids area and Amazon tours. Which one?','En el hotel: piscinas, spa, gimnasio 24 h, 2 restaurantes, 2 bares, área infantil y paseos.'),[[iaT('Piscinas','Pools','Piscinas'),'lazer:piscina'],[iaT('Bares','Bars','Bares'),'lazer:bar'],[iaT('Spa','Spa','Spa'),'lazer:spa']]);
  case 'pagamento':return R(iaT('Formas de pagamento:\n• Pix: aprovação na hora e '+(S.pixDiscount||5)+'% de desconto\n• Cartão de crédito: em até 6× sem juros (você escolhe as parcelas)\n• Cartão de débito: à vista\n• Pagar na chegada, no hotel\nNo room service também dá para pagar na conta do quarto ou com pontos.',
      'Payment methods:\n• Pix: instant, '+(S.pixDiscount||5)+'% off\n• Credit card: up to 6 interest-free installments\n• Debit card\n• Pay on arrival','Formas de pago: Pix ('+(S.pixDiscount||5)+'% de descuento), tarjeta de crédito hasta 6 cuotas sin intereses, débito, o pagar al llegar.'));
  case 'local':return R(iaT('Estamos em '+([S.address,S.city].filter(Boolean).join(', ')||'Manaus, AM')+', perto do Rio Negro. O mapa do hotel (piscinas, restaurantes, bares) fica em "Onde estamos", no site. Oferecemos transfer do aeroporto.','We are in '+([S.address,S.city].filter(Boolean).join(', ')||'Manaus, AM')+'. See "Where we are" on the site. Airport transfer available.','Estamos en Manaus, AM. Ofrecemos traslado desde el aeropuerto.'));
  case 'transfer':return R(iaT('Temos transfer do aeroporto para o hotel: agende em Explorar → Passeios (Transfer). Se precisar de um táxi agora, a recepção chama para você.','We offer airport transfer: book it under Explore → Tours. Need a taxi now? Reception can call one.','Ofrecemos traslado del aeropuerto.'),[[iaT('Ver transfer','See transfer','Ver traslado'),'explorar']]);
  case 'estacionamento':return R(iaT('Temos estacionamento com valet para hóspedes. É só avisar na chegada.','We have valet parking for guests.','Tenemos estacionamiento con valet.'));
  case 'pet':return R(iaT('Pets pequenos são aceitos em alguns quartos, com aviso antes. Quer que eu passe para a recepção confirmar?','Small pets are allowed in some rooms with prior notice. Shall I ask reception?','Se aceptan mascotas pequeñas con aviso previo.'),[[iaT('Sim, perguntar à recepção','Yes, ask reception','Sí, preguntar'),'recepcao']]);
  case 'pontos':return R(iaT('Clube Tatuyu: cada real gasto vira 1 ponto, e 100 pontos valem R$ 5 de desconto. Também temos promoções (fim de semana, aniversário, criança) que entram sozinhas no total quando valem, e pacotes com passeios.','Tatuyu Club: 1 point per real spent; 100 points = R$ 5 off. Promotions are applied automatically.','Club Tatuyu: 1 punto por real; 100 puntos = R$ 5.'),[[iaT('Ver ofertas e pontos','See offers and points','Ver ofertas'),'explorar']]);
  case 'acessivel':return R(iaT('Temos o Quarto Acessível: banheiro adaptado, barras de apoio e portas largas. Nas ofertas dá para filtrar só quartos acessíveis.','We have an Accessible Room with an adapted bathroom and grab bars.','Tenemos una habitación accesible.'),bReservar);
  case 'regras':return R(iaT('Regras principais: silêncio das 22h às 8h, proibido fumar nos quartos, crianças na piscina só com um adulto e o Bar Lounge é só para maiores de 18. As regras completas ficam no botão "Regras do hotel", no topo do site.','Main rules: quiet hours 10 pm–8 am, no smoking in rooms, children in the pool only with an adult, Bar Lounge 18+.','Silencio de 22 a 8 h, prohibido fumar en las habitaciones.'));
  case 'contato':return R(iaT('A recepção atende 24h. Pelo app você fala com ela por mensagem; eu também posso passar sua pergunta agora.','Reception is available 24/7. I can pass your question to them now.','La recepción atiende 24 h.'),[[iaT('Falar com a recepção','Talk to reception','Hablar con la recepción'),'recepcao']]);
  case 'comodidade':{const q2=' '+iaNorm(txt||'')+' ';const tys=d.roomTypes||[];const all=[...new Set(tys.flatMap(t=>t.amenities||[]))];
    const ITENS=[['frigobar',['frigobar','minibar'],['frigobar','minibar']],['cofre',['cofre','safe'],['cofre']],['tv',['tv','televisao','netflix','smart tv'],['tv']],['ar-condicionado',['ar condicionado','ar-condicionado','ar'],['ar-condicionado','ar condicionado']],['banheira',['banheira','hidromassagem','jacuzzi','bathtub'],['banheira','hidromassagem','ofuro']]];
    const it=ITENS.find(([n,ks])=>ks.some(k=>q2.includes(' '+k+' ')));
    if(it){const quais=tys.filter(t=>(t.amenities||[]).some(a=>it[2].some(k=>iaNorm(a).includes(k))));
      if(quais.length)return R(iaT('Sim! '+(quais.length===tys.length?'Todos os quartos têm '+it[0]+'.':'Têm '+it[0]+': '+quais.map(t=>t.name).join(', ')+'.'),'Yes! '+(quais.length===tys.length?'Every room has a '+it[0]+'.':'Rooms with '+it[0]+': '+quais.map(t=>t.name).join(', ')+'.'),'¡Sí! '+(quais.length===tys.length?'Todas tienen '+it[0]+'.':it[0]+': '+quais.map(t=>t.name).join(', ')+'.')),bReservar);
      if(it[0]==='cofre')return R(iaT('Sim, todos os quartos têm cofre digital, do tamanho de um notebook.','Yes, every room has a digital safe that fits a laptop.','Sí, todas las habitaciones tienen caja fuerte.'));
      if(it[0]==='banheira')return R(iaT('Banheira de hidromassagem tem na área das piscinas (aquecida, aberta das 6h à meia-noite). Nos quartos, a Suíte Presidencial e as suítes têm banheiro maior; veja em "Ver quarto".','The heated hot tub is in the pool area (6 am–midnight).','El jacuzzi climatizado está en el área de piscinas.'),[[iaT('Ver piscinas','See pools','Ver piscinas'),'lazer:piscina']]);
      return R(iaT('Sim, todos os quartos têm '+it[0]+'.','Yes, every room has '+it[0]+'.','Sí, todas tienen '+it[0]+'.'))}
    if(/ (tomada|220v|110v|voltagem) /.test(q2))return R(iaT('As tomadas dos quartos são 220V (padrão de Manaus), com entrada brasileira de 3 pinos. Se precisar de adaptador, a recepção empresta.','Room outlets are 220V with Brazilian 3-pin sockets. Reception can lend you an adapter.','Los enchufes son de 220V. La recepción presta adaptadores.'));
    if(/ (secador|toalha|toalhas|roupao|berco|travesseiro|cobertor|ferro) /.test(q2))return R(iaT('Sim! Todos os quartos têm toalhas e secador de cabelo. Roupão, berço, travesseiro ou cobertor extra você pede pelo app (aba Estadia → Pedir itens) e a governança leva no quarto, sem custo.','Yes! All rooms have towels and a hair dryer. Extra robe, crib, pillow or blanket can be requested in the app at no cost.','¡Sí! Todas las habitaciones tienen toallas y secador. Puedes pedir extras por la app.'),[[iaT('Abrir minha estadia','Open my stay','Abrir mi estadía'),'estadia']]);
    const comuns=all.filter(a=>tys.every(t=>(t.amenities||[]).includes(a)));
    return R(iaT('Todos os quartos têm: '+(comuns.length?comuns.join(', '):'Wi-Fi, ar-condicionado e TV')+'. Cada tipo de quarto tem ainda outros itens (varanda, banheira, cozinha…): veja em "Ver quarto". E dá para personalizar o frigobar e os canais de TV na reserva.','Every room has: '+(comuns.length?comuns.join(', '):'Wi-Fi, A/C and TV')+'. Each room type has extras; see "View room".','Todas las habitaciones tienen: '+(comuns.length?comuns.join(', '):'Wi-Fi, aire y TV')+'.'),bReservar)}
  case 'lavanderia':return R(iaT('Temos lavanderia: deixe a roupa no saquinho do quarto e peça a coleta pelo app ou na recepção. Fica pronta em até 24h e o valor vai para a conta do quarto.','We have laundry service: request pickup in the app or at reception. Ready within 24h, charged to your room.','Tenemos lavandería: pide la recogida por la app. Lista en 24 h.'));
  case 'moeda':return R(iaT('Os pagamentos no hotel são em reais (Pix, cartão de crédito em até 6×, débito). Cartões internacionais são aceitos e o banco faz a conversão. Para trocar dinheiro, a recepção indica uma casa de câmbio perto.','Payments are in Brazilian reais (Pix, credit up to 6×, debit). International cards are accepted; your bank converts. Reception can point you to a currency exchange.','Los pagos son en reales. Se aceptan tarjetas internacionales.'));
  case 'tchau':return R(iaT('Até mais! Qualquer coisa, é só tocar no botão redondo de novo.','Bye! Tap the round button anytime.','¡Hasta luego!'));
  case 'ola':return R(iaT('Olá'+(me&&me.name?', '+me.name.split(' ')[0]:'')+'! Sou o assistente do Hotel Tatuyu. Posso ajudar a reservar, ver preços, horários, lazer, cardápio, pagamento, sua reserva e muito mais. O que você precisa?','Hi! I am the Hotel Tatuyu assistant. I can help you book, check prices, hours, leisure, menu, payment and your booking.','¡Hola! Soy el asistente del Hotel Tatuyu. ¿En qué te ayudo?'));
  case 'obrigado':return R(iaT('Por nada! Se precisar de mais alguma coisa, é só chamar aqui.','You are welcome! Just ask if you need anything else.','¡De nada!'));
  case 'comousar':return R(iaT('O app funciona em 4 passos: 1) reserve e pague; 2) faça o check-in digital; 3) abra o quarto pelo celular; 4) peça room service e aproveite o lazer. Toque abaixo para ver o passo a passo.','The app works in 4 steps: book and pay, digital check-in, open your room with your phone, then order and enjoy. Tap below for the walkthrough.','La app funciona en 4 pasos. Toca abajo para ver el paso a paso.'),[[iaT('Ver como funciona','See how it works','Ver cómo funciona'),'comofunciona']]);
  case 'ajuda':return R(iaT('Posso ajudar com: reservas e preços, check-in e check-out, Wi-Fi, café e restaurantes, room service, piscinas, spa, academia e personal, bares, área kids, passeios, pagamento (Pix, crédito em até 6×, débito), cancelamento, sua reserva, e posso chamar a recepção.','I can help with bookings and prices, check-in/out, Wi-Fi, food, pools, spa, gym, bars, kids, tours, payment, cancellation and your booking.','Puedo ayudar con reservas, precios, horarios, comida, ocio, pagos y más.'));
  }
  return null}

function iaEntidade(e,{d}){const o=e.obj;
  if(e.tipo==='quarto')return {t:iaT(o.name+': '+(o.size?o.size+' m² · ':'')+(o.bed||'')+' · até '+(o.capacity||2)+' pessoa'+((o.capacity||2)>1?'s':'')+'. Diárias a partir de '+money(iaPrecoTipo(o))+'.'+(o.description?'\n'+o.description:''),o.name+': '+(o.size?o.size+' m² · ':'')+'up to '+(o.capacity||2)+' guests. From '+money(iaPrecoTipo(o))+' per night.'),b:[[iaT('Ver quartos e reservar','See rooms and book','Ver habitaciones'),'reservar']]};
  if(e.tipo==='passeio')return {t:o.name+(o.duration?' · '+o.duration:'')+(o.time?' · '+iaT('saída','departs','salida')+' '+o.time:'')+' · '+(o.price?money(o.price)+iaT(' por pessoa',' per person',' por persona'):iaT('grátis','free','gratis')),b:[[iaT('Agendar','Book','Reservar'),'explorar']]};
  if(e.tipo==='prato')return {t:o.name+(o.price?' · '+money(o.price):'')+iaT('. Está no cardápio do room service: peça pela aba Pedidos.','. It is on the room service menu: order in the Orders tab.','. Está en el menú del room service.'),b:[[iaT('Fazer pedido','Order','Pedir'),'pedidos']]};
  if(e.tipo==='rest')return {t:o.nome+': '+o.desc+'\n'+o.servicos.map(([s,h])=>'• '+s+': '+h).join('\n'),b:[[iaT('Ver cardápio do dia','See today\'s menu','Ver menú'),'lazer:restaurante']]};
  if(e.tipo==='bar')return {t:o.nome+' · '+o.horario+'\n'+o.desc,b:[[iaT('Ver bares','See bars','Ver bares'),'lazer:bar']]};
  if(e.tipo==='pisc')return {t:o.nome+': '+o.publico+' · '+o.prof+' · '+o.formato,b:[[iaT('Ver piscinas','See pools','Ver piscinas'),'lazer:piscina']]};
  return null}

/* tipo de pergunta: responde só o que foi perguntado (onde/como, horário, preço, idade) */
const IA_FAC_PAL={
 horario:['que horas','horario','horarios','abre','fecha','funciona','aberto','aberta','ate que horas','que hora','what time','hours','open','close','horas'],
 como:['onde','como','inscri','inscrev','cadastr','agendar','agendo','agenda','marcar','marco','reservo','reserva da mesa','reservar mesa','pedir','peco','solicitar','fazer o','faco','where','how','sign up','register','donde','como hago'],
 preco:['quanto','preco','valor','custa','incluso','inclusa','incluido','included','pago','pagar','gratis','gratuito','cobra','cobrado','paga','price','cost','how much','free','cuanto'],
 toalha:['toalha','toalhas','towel'],aquecida:['aquecid','quente','fria','temperatura','heated','warm'],vegetariano:['vegetarian','vegano','vegana','vegan','sem carne','sem gluten','alergia','intoleran'],
 idade:['idade','anos','menor','menores','maior de','criancas podem','crianca pode','pode crianca','pode levar crianca','age','+18','18 anos','adolescente']};
function iaFacetas(q){return Object.keys(IA_FAC_PAL).filter(k=>IA_FAC_PAL[k].some(w=>q.includes(' '+w+' ')||(w.length>=5&&q.includes(' '+w))))}
function iaFacTexto(id,f,{d,settings}){const S=settings||{};
  const menuP=(d.menu||[]).map(m=>+m.price).filter(Boolean);const tr=(d.tours||[]).find(x=>x.cat==='transfer');
  const T={
  kids:{horario:()=>iaT('A área kids funciona todos os dias, das 9h às 18h.','The kids area is open daily, 9 am–6 pm.','El área infantil abre de 9 a 18 h.'),
    como:()=>iaT('A inscrição é feita no app, em Lazer → Área kids → "Cadastrar na área kids". Preencha o nome e a idade da criança, os dias e o horário, envie o documento da criança e confirme. Você precisa estar logado e ter uma reserva.','Sign up in the app: Leisure → Kids area → "Register". Fill in the child\'s name, age, days and time, upload the child\'s document and confirm. You must be signed in with a booking.','La inscripción se hace en la app: Ocio → Área infantil → "Registrar". Necesitas estar conectado y tener una reserva.'),
    preco:()=>iaT('A área kids não tem custo para hóspedes.','The kids area is free for guests.','El área infantil es gratis para huéspedes.'),
    idade:()=>iaT('É para crianças de 3 a 12 anos.','It is for children aged 3 to 12.','Es para niños de 3 a 12 años.')},
  piscina:{horario:()=>iaT('As piscinas abrem todos os dias, das 6h à meia-noite. Tem salva-vidas das 8h às 20h.','Pools are open daily from 6 am to midnight; lifeguard 8 am–8 pm.','Las piscinas abren de 6 a 24 h.'),
    como:()=>iaT('Não precisa agendar: é só ir, com a chave digital do quarto. As piscinas ficam na área de lazer, ao lado do Bar da Piscina.','No booking needed: just go, using your digital room key.','No hace falta reservar.'),
    preco:()=>iaT('As piscinas são grátis para hóspedes.','Pools are free for guests.','Las piscinas son gratis para huéspedes.'),
    toalha:()=>iaT('Sim, as toalhas de piscina são entregues no local, sem custo.','Yes, pool towels are provided on site, free.','Sí, las toallas se entregan en la piscina.'),
    aquecida:()=>iaT('A hidromassagem e as duas piscinas infantis são aquecidas. A piscina adulto e a semiolímpica têm água em temperatura natural (por volta de 28 °C).','The hot tub and kids pools are heated; the adult pools are around 28 °C.','El jacuzzi y las piscinas infantiles son climatizados.'),
    idade:()=>iaT('Crianças podem usar, mas só acompanhadas de um adulto responsável. As piscinas infantis são para crianças até 12 anos.','Children may use them only with a responsible adult.','Los niños solo con un adulto.')},
  spa:{horario:()=>iaT('O spa abre todos os dias, das 9h às 21h.','The spa is open daily, 9 am–9 pm.','El spa abre de 9 a 21 h.'),
    como:()=>iaT('Agende no app: Lazer → Spa → escolha o serviço, o dia e o horário → "Confirmar agendamento". Chegue 15 minutos antes.','Book in the app: Leisure → Spa → choose service, day and time → Confirm.','Reserva en la app: Ocio → Spa.'),
    preco:()=>typeof SPA_SERV!=='undefined'?iaT('Preços do spa (vão para a conta do quarto):','Spa prices (charged to your room):','Precios del spa:')+'\n'+SPA_SERV.map(([n,du,p])=>'• '+n+' ('+du+'): '+money(p)).join('\n'):null,
    idade:()=>iaT('O spa é para maiores de 16 anos; menores só com um responsável.','The spa is for ages 16+.','El spa es para mayores de 16 años.')},
  academia:{horario:()=>iaT('A academia fica aberta 24 horas. O personal trainer atende das 6h às 21h.','The gym is open 24 hours; personal trainers 6 am–9 pm.','El gimnasio abre 24 horas.'),
    como:()=>iaT('Agende no app: Lazer → Academia → escolha o dia e o horário. Para personal trainer, use "Agendar personal trainer" na mesma tela. A entrada é com a chave digital do quarto.','Book in the app: Leisure → Gym → choose day and time. For a trainer, use "Book a personal trainer" on the same screen.','Reserva en la app: Ocio → Gimnasio.'),
    preco:()=>iaT('A academia é grátis para hóspedes. Personal trainer: R$ 90 por hora (alongamento: R$ 70), na conta do quarto.','The gym is free; personal trainer R$ 90/hour.','El gimnasio es gratis; entrenador R$ 90/hora.'),
    idade:()=>iaT('A academia é para maiores de 16 anos.','The gym is for ages 16+.','El gimnasio es para mayores de 16.')},
  bar:{horario:()=>iaT('Bar da Piscina: das 11h às 19h30. Bar Lounge Tatuyu: das 13h às 20h.','Pool Bar: 11 am–7:30 pm. Bar Lounge: 1–8 pm.','Bar de la Piscina: 11 a 19:30 h. Lounge: 13 a 20 h.'),
    como:()=>iaT('No Bar da Piscina não precisa reservar, é só ir. Para o Bar Lounge, reserve a mesa no app: Lazer → Bares → Bar Lounge Tatuyu → escolha o dia e o horário.','Pool Bar: just go. Bar Lounge: book a table in the app under Leisure → Bars.','Bar de la Piscina: sin reserva. Lounge: reserva en la app.'),
    preco:()=>iaT('O consumo vai para a conta do quarto. No Lounge, coquetéis de R$ 32 a R$ 46 e petiscos de R$ 24 a R$ 68. Reservar a mesa é grátis.','Drinks R$ 32–46, snacks R$ 24–68; table booking is free.','Cócteles de R$ 32 a 46.'),
    idade:()=>iaT('O Bar Lounge é só para maiores de 18 anos (pedimos documento). No Bar da Piscina crianças podem ir, mas bebida alcoólica só para maiores de 18.','Bar Lounge is 18+ only. Kids may go to the Pool Bar, but alcohol is 18+.','El Lounge es solo para mayores de 18.')},
  cafe:{horario:()=>iaT('O café da manhã é servido todos os dias, das 6h30 às 10h30.','Breakfast is served daily, 6:30–10:30 am.','El desayuno es de 6:30 a 10:30.'),
    como:()=>iaT('É no Café Tatuyu, no térreo. Não precisa reservar: é só ir.','At Café Tatuyu, ground floor. No booking needed.','En el Café Tatuyu, planta baja.'),
    preco:()=>iaT('O café da manhã já está incluso na diária.','Breakfast is included in the rate.','El desayuno está incluido.')},
  restaurante:{horario:()=>{try{return RESTAURANTES.map(r=>r.nome+': '+r.servicos.map(([s,h])=>s.toLowerCase()+' '+h).join(', ')).join('\n')}catch(e){return null}},
    vegetariano:()=>iaT('Sim, os dois restaurantes têm pratos vegetarianos todos os dias, e o room service também. Para alergias ou dieta sem glúten, avise o garçom ou escreva no pedido.','Yes, both restaurants have vegetarian dishes daily. For allergies, tell the waiter.','Sí, hay platos vegetarianos todos los días.'),
    como:()=>iaT('Não precisa reservar: é só ir no horário. O cardápio do dia fica no app em Lazer → Restaurantes.','No booking needed. Today\'s menu is in the app under Leisure → Restaurants.','No hace falta reservar.'),
    preco:()=>iaT('O café da manhã é incluso. Almoço e jantar são à la carte e vão para a conta do quarto'+(menuP.length?' (pratos de '+money(Math.min(...menuP))+' a '+money(Math.max(...menuP))+')':'')+'.','Breakfast is included; lunch and dinner are à la carte.','El desayuno está incluido.')},
  checkin:{horario:()=>iaT('Check-in a partir das '+(S.checkinTime||'14:00')+'. Check-out até as '+(S.checkoutTime||'12:00')+'.','Check-in from '+(S.checkinTime||'14:00')+'; check-out by '+(S.checkoutTime||'12:00')+'.','Check-in desde las '+(S.checkinTime||'14:00')+'; check-out hasta las '+(S.checkoutTime||'12:00')+'.'),
    como:()=>iaT('Faça pelo app: Estadia → "Fazer check-in digital" → envie a frente e o verso do documento e os dados dos acompanhantes. Quando o quarto ficar pronto, a chave digital libera no celular. O check-out é em Estadia → "Fazer check-out".','In the app: Stay → "Digital check-in" → upload your ID. Check-out is under Stay → "Check-out".','En la app: Estadía → "Check-in digital".')},
  passeio:{como:()=>iaT('Agende no app: Explorar → Passeios → "Agendar" → escolha o dia e quantas pessoas vão → confirme.','Book in the app: Explore → Tours → "Book" → day and number of people.','Reserva en la app: Explorar → Paseos.'),
    preco:()=>{const ts=(d.tours||[]).filter(x=>x.active&&x.cat!=='transfer');return ts.length?ts.map(x=>'• '+x.name+': '+(x.price?money(x.price)+iaT(' por pessoa',' per person',' por persona'):iaT('grátis','free','gratis'))).join('\n'):null},
    horario:()=>{const ts=(d.tours||[]).filter(x=>x.active&&x.cat!=='transfer'&&x.time);return ts.length?ts.map(x=>'• '+x.name+': '+iaT('saída','departs','salida')+' '+x.time+(x.duration?' ('+x.duration+')':'')).join('\n'):null}},
  reservar:{preco:()=>{const m=iaPrecoMin(d);return m?iaT('As diárias começam em '+money(m)+'. O valor muda com o quarto e as datas; Pix tem '+(S.pixDiscount||5)+'% de desconto.','Rates start at '+money(m)+' per night.','Desde '+money(m)+' por noche.'):null}},
  roomservice:{como:()=>iaT('No app: aba Pedidos → escolha os pratos → escolha como pagar → "Fazer pedido". Você acompanha cada etapa.','In the app: Orders tab → choose dishes → pay → place order.','En la app: pestaña Pedidos.'),
    preco:()=>menuP.length?iaT('Os pratos do room service vão de '+money(Math.min(...menuP))+' a '+money(Math.max(...menuP))+'.','Room service dishes from '+money(Math.min(...menuP))+' to '+money(Math.max(...menuP))+'.','Platos de '+money(Math.min(...menuP))+' a '+money(Math.max(...menuP))+'.'):null,
    horario:()=>iaT('O room service atende todos os dias, das 6h à meia-noite.','Room service runs daily, 6 am–midnight.','Room service de 6 a 24 h.')},
  cancelar:{como:()=>iaT('No app: Estadia → "Cancelar esta reserva" (toque duas vezes para confirmar). Se tiver mais de uma reserva, em "Outras reservas" cada uma tem o seu botão Cancelar.','In the app: Stay → "Cancel this booking".','En la app: Estadía → "Cancelar esta reserva".'),
    preco:()=>iaT('Cancelar é grátis até 48h antes do check-in. Depois disso, é cobrada 1 diária.','Free up to 48h before check-in; after that, 1 night is charged.','Gratis hasta 48 h antes; después se cobra 1 noche.')},
  transfer:{como:()=>iaT('Agende no app: Explorar → Passeios → Transfer, com o dia e o horário do seu voo.','Book in the app: Explore → Tours → Transfer.','Reserva en la app: Explorar → Traslado.'),
    preco:()=>tr&&tr.price?iaT('O transfer custa '+money(tr.price)+' por trajeto.','The transfer costs '+money(tr.price)+' per trip.','El traslado cuesta '+money(tr.price)+'.'):null},
  lavanderia:{como:()=>iaT('Deixe a roupa no saquinho do quarto e peça a coleta pelo app ou na recepção.','Leave clothes in the room bag and request pickup.','Deja la ropa en la bolsa y pide la recogida.'),
    horario:()=>iaT('A roupa fica pronta em até 24 horas.','Ready within 24 hours.','Lista en 24 horas.'),
    preco:()=>iaT('O valor depende da peça e vai para a conta do quarto; a tabela fica no saquinho do quarto.','Price depends on the item and goes on your room bill.','El precio depende de la prenda.')}};
  const fn=T[id]&&T[id][f];return fn?fn():null}

/* ---------- mapa do app: "onde fica...", "cadê...", "em que parte..." ---------- */
const IA_ONDE=/ (onde|aonde|cade|kd|em que (aba|parte|lugar|tela|menu)|qual (aba|parte|tela|menu|botao)|como (acho|encontro|chego na|chego no|vou na|vou no|abro|entro|acesso)|onde (fica|esta|encontro|acho|vejo|clico|tem)|where|find|donde) /;
/* [palavras, PT, EN, ES, ação] */
const IA_MAPA=[
 [['promoc','promocao','promocoes','oferta','ofertas','pacote','pacotes','desconto','descontos','promo','deals','offers','packages'],
  'As promoções e os pacotes ficam na parte "Ofertas": no site, toque em "Ofertas" no menu do topo (ou role a página até "Pacotes e promoções"). Ali você escolhe a promoção ou o pacote e já reserva. No app do hóspede, ficam em Explorar.',
  'Promotions and packages are under "Offers": on the site, tap "Offers" in the top menu (or scroll to "Packages and promotions"). In the guest app, they are under Explore.',
  'Las promociones y paquetes están en "Ofertas", en el menú superior del sitio.','site:ofertas'],
 [['quarto','quartos','suite','suites','acomodac','rooms','habitacion'],
  'Os quartos ficam na parte "Quartos": no site, toque em "Quartos" no menu do topo. Em cada quarto tem "Ver quarto" (fotos, preço e reserva) e "Personalizar".',
  'Rooms are under "Rooms" in the top menu of the site. Each room has "View room" and "Customize".','Las habitaciones están en "Habitaciones", en el menú superior.','site:quartos'],
 [['pedido','pedidos','room service','cardapio do quarto','pedir comida','lanche'],
  'Os pedidos ficam na parte "Pedidos": no site, toque em "Pedidos" no menu do topo; no app do hóspede, na aba Pedidos (embaixo). Lá você vê o cardápio, faz o pedido e acompanha cada etapa.',
  'Orders are under "Orders": in the site top menu, or the Orders tab in the guest app.','Los pedidos están en "Pedidos".','pedidos'],
 [['lazer','piscina','piscinas','spa','academia','bar','bares','restaurante','restaurantes','area kids','kids','cardapio'],
  'Isso fica na parte "Lazer": no site, toque em "Lazer" no menu do topo. Lá estão piscinas, spa, restaurantes (com o cardápio do dia), bares, academia e área kids; toque em um deles para ver detalhes e agendar.',
  'That is under "Leisure" in the site top menu: pools, spa, restaurants (daily menu), bars, gym and kids area.','Eso está en "Ocio", en el menú superior.','site:experiencias'],
 [['localizacao','mapa','endereco','onde estamos','como chegar'],
  'O mapa e o endereço ficam na parte "Localização": no site, toque em "Localização" no menu do topo.',
  'The map and address are under "Location" in the site top menu.','El mapa está en "Ubicación".','site:local'],
 [['avaliac','avaliar','comentario','comentarios','nota','notas','reviews'],
  'As avaliações ficam no site, mais para baixo, na parte "Avaliações". Para avaliar a sua estadia, depois do check-out vá em Estadia → Outras reservas → "Avaliar estadia" (ou o botão "Avaliar" na parte de avaliações do site).',
  'Reviews are further down the site, in "Reviews". To rate your stay, after check-out go to Stay → Other bookings → "Rate your stay".','Las opiniones están más abajo en el sitio.','site:avaliacoes'],
 [['regra','regras'],
  'As regras do hotel ficam no botão de prancheta no topo do site, ao lado do idioma e do tema ("Regras do hotel").',
  'Hotel rules are in the clipboard button at the top of the site, next to language and theme.','Las reglas están en el botón de portapapeles arriba.','regras'],
 [['idioma','lingua','ingles','espanhol','portugues','traduz','language','english','spanish'],
  'O idioma fica no topo da página: no seletor "PT · Português" você troca para EN (inglês) ou ES (espanhol). O site inteiro muda.',
  'Language is at the top of the page: use the "PT · Português" selector to switch to EN or ES.','El idioma está arriba: selector PT / EN / ES.',null],
 [['tema','modo escuro','modo claro','escuro','claro','dark mode','light mode'],
  'O tema claro/escuro fica no botão de sol/lua no topo da página, ao lado do idioma.',
  'Light/dark theme is the sun/moon button at the top, next to language.','El tema está en el botón sol/luna arriba.',null],
 [['minha reserva','minhas reservas','login','entrar','minha conta','conta','perfil'],
  'Sua reserva e sua conta ficam no botão "Minha reserva", no canto de cima do site. Depois de entrar, o app do hóspede abre com as abas Reservar, Estadia, Pedidos e Explorar; o seu perfil é o ícone de pessoa no topo.',
  'Your booking and account are under "My booking" at the top right. After signing in, the guest app opens with Book, Stay, Orders and Explore tabs.','Tu reserva está en "Mi reserva", arriba.','estadia'],
 [['criar conta','cadastro de hospede','cadastrar','registrar','sign up','create account'],
  'Para criar sua conta: botão "Minha reserva", no topo do site → "Criar conta de hóspede".',
  'To create an account: "My booking" at the top → "Create guest account".','Para crear cuenta: "Mi reserva" → "Crear cuenta".','estadia'],
 [['esqueci','senha','recuperar senha','trocar senha','forgot password','password'],
  'Esqueceu a senha? Botão "Minha reserva" → "Esqueci minha senha": digite seu e-mail, use o código de 6 dígitos que aparece e crie a senha nova. Para trocar a senha já logado: ícone de pessoa no topo do app → "Trocar minha senha".',
  'Forgot your password? "My booking" → "Forgot my password". To change it when signed in: person icon → "Change my password".','"Mi reserva" → "Olvidé mi contraseña".','estadia'],
 [['check in','checkin','check out','checkout','chave','chave digital','voucher','qr','meu quarto'],
  'Isso fica na aba "Estadia" do app do hóspede: lá estão o check-in digital, a chave digital (abrir o quarto pelo celular), o voucher com QR Code, a conta do quarto e o check-out.',
  'That is in the "Stay" tab of the guest app: digital check-in, digital key, voucher, room bill and check-out.','Eso está en la pestaña "Estadía".','estadia'],
 [['cancelar','cancelamento','outras reservas'],
  'Para cancelar: aba "Estadia" → "Cancelar esta reserva". As outras reservas aparecem embaixo, em "Outras reservas", cada uma com o seu botão Cancelar.',
  'To cancel: "Stay" tab → "Cancel this booking". Other bookings are listed below with their own Cancel button.','Para cancelar: pestaña "Estadía".','estadia'],
 [['ponto','pontos','clube','fidelidade','nivel'],
  'Os pontos do Clube Tatuyu ficam na aba "Explorar" do app do hóspede: saldo, extrato e como ganhar mais.',
  'Tatuyu Club points are in the "Explore" tab of the guest app.','Los puntos están en la pestaña "Explorar".','explorar'],
 [['passeio','passeios','tour','tours','experiencia','experiencias','transfer'],
  'Os passeios e o transfer ficam na aba "Explorar" do app do hóspede → Passeios. Toque em "Agendar", escolha o dia e quantas pessoas vão.',
  'Tours and transfer are in the "Explore" tab → Tours.','Los paseos están en "Explorar" → Paseos.','explorar'],
 [['notificac','avisos','sino'],
  'As notificações ficam no sino, no topo do app do hóspede.',
  'Notifications are the bell at the top of the guest app.','Las notificaciones están en la campana.',null],
 [['personaliz','frigobar','canais','roupa de cama'],
  'A personalização do quarto fica no botão "Personalizar", ao lado de "Ver quarto", em cada quarto. Também aparece na hora de reservar. Taxa fixa de R$ 230,00 para até 20 itens.',
  'Room customization is the "Customize" button next to "View room". Fixed fee R$ 230 for up to 20 items.','La personalización está en el botón "Personalizar".','site:quartos'],
 [['cupom','cupons','codigo promocional','voucher de desconto'],
  'O cupom é digitado na tela de pagamento da reserva, no campo "Cupom", logo acima das formas de pagamento.',
  'Enter coupons on the booking payment screen, in the "Coupon" field.','El cupón se escribe en la pantalla de pago.',null],
 [['pagamento','pagar','parcela','parcelas','cartao','pix'],
  'As formas de pagamento aparecem na última tela da reserva ("Confirmar e pagar"): Pix, cartão (débito ou crédito em até 6×) ou pagar no hotel. O resumo do valor fica logo acima do botão Pagar.',
  'Payment options are on the last booking screen ("Confirm and pay").','Las formas de pago están en la última pantalla de la reserva.',null],
 [['voo','passagem','flight'],
  'Os dados do seu voo ficam na aba "Estadia", no cartão "Seu voo".',
  'Your flight details are in the "Stay" tab, "Your flight" card.','Tu vuelo está en "Estadía".','estadia'],
 [['trabalhe','emprego','vaga de emprego','curriculo','trabalhar','jobs','career'],
  'Para trabalhar no hotel: no fim da página do site, na parte "Trabalhe conosco", envie seu currículo.',
  'To work at the hotel: "Work with us" at the bottom of the site.','"Trabaje con nosotros", al final del sitio.','trabalhe'],
 [['area da equipe','funcionario','funcionarios','equipe','staff','painel'],
  'A Área da equipe (para funcionários) fica no rodapé do site, no link "Área da equipe", com cadeado.',
  'The Staff area is in the site footer ("Staff area").','El área del personal está en el pie de página.','equipe'],
 [['chat','recepcao','atendimento'],
  'O chat é este aqui, no botão redondo do canto. Se precisar de uma pessoa, peça "falar com a recepção" que eu passo a mensagem.',
  'This is the chat (round button). Ask to "talk to reception" to reach a person.','Este es el chat.',null],
 [['toalha extra','travesseiro','cobertor','limpeza','arrumar o quarto','itens'],
  'Para pedir limpeza ou itens (toalhas, travesseiro, cobertor): app do hóspede → aba Pedidos → "Pedir limpeza" ou "Pedir itens".',
  'To request cleaning or items: guest app → Orders tab.','Para pedir limpieza o artículos: pestaña Pedidos.','pedidos']];

function iaOnde(q){if(!IA_ONDE.test(q))return null;let best=null;
  const GEN=['quarto','lazer','pedido','minha reserva'];
  IA_MAPA.forEach((m,i)=>{let hits=m[0].filter(w=>q.includes(' '+w)).reduce((a,w)=>a+(w.includes(' ')?2:1),0);if(hits&&GEN.some(g=>m[0].includes(g)))hits-=0.5;if(hits&&(!best||hits>best.h))best={h:hits,m,gen:GEN.some(g=>m[0].includes(g))}});
  if(!best)return null;const m=best.m;return {t:iaT(m[1],m[2],m[3]),b:m[4]?[[iaT('Ir para lá','Take me there','Ir allí'),m[4]]]:[],id:'onde',gen:best.gen}}

function iaResponder(txt,ctx){const q=' '+iaNorm(txt).replace(/\s+/g,' ').trim()+' ';
  const sc=iaPontua(q);let id=sc.length?sc[0][0]:null;
  {const on=iaOnde(q);const espec=['kids','spa','academia','bar','restaurante','passeio','roomservice','checkin','cancelar','transfer','lavanderia','piscina','cafe'];if(on&&!(on.gen&&id&&espec.includes(id)))return on}
  if(/ esqueci /.test(q)||(/ senha /.test(q)&&/ (minha|conta|login|entrar|trocar|mudar|recuperar) /.test(q))){const m=IA_MAPA.find(x=>x[0].includes('esqueci'));return {t:iaT(m[1],m[2],m[3]),b:[[iaT('Ir para lá','Take me there','Ir allí'),m[4]]],id:'onde'}}
  /* "minha reserva" só quando a pessoa fala da reserva dela; "quero fazer uma reserva" é reservar */
  if(id==='minha'&&/ (fazer|quero|nova|como) /.test(q)&&!/ (minha|meu) /.test(q))id='reservar';
  if(sc.length>1&&sc[0][0]==='ola')id=sc[1][0];
  if(sc.length>1&&sc[0][0]==='precos'&&!['quartos','reservar','minha'].includes(sc[1][0]))id=sc[1][0];
  /* assuntos genéricos (quarto, minha reserva) perdem para o assunto específico da frase */
  if(sc.length>1&&['quartos','minha','precos'].includes(id)){const esp=sc.find(x=>!['quartos','minha','precos','ola','reservar'].includes(x[0]));if(esp)id=esp[0]}
  if(id==='reservar'){const laz=sc.find(x=>['bar','spa','academia','passeio','kids','restaurante','transfer'].includes(x[0]));if(laz)id=laz[0]}
  if(id==='piscina'&&sc.some(x=>x[0]==='comodidade')&&/ (toalha|toalhas|hidromassagem|jacuzzi) /.test(q))id='piscina';
  else if(sc.length>1&&id!=='comodidade'&&sc.some(x=>x[0]==='comodidade')&&['quartos','reservar'].includes(id))id='comodidade';
  if(id==='recepcao')return {recepcao:true,id};
  const ent=iaAcha(q,ctx.d);
  if(ent&&(!id||['quartos','precos','restaurante','passeio','bar','piscina','roomservice'].includes(id))){const r=iaEntidade(ent,ctx);if(r)return Object.assign(r,{id:id||'ent'})}
  /* continuação da conversa: só quando a mensagem é apenas "como faço?", "sim", "e o preço?"... */
  const resto=q.replace(/ (e|o|a|os|as|eu|entao|mas|por favor|pfv|ne|isso|aqui|ai|faco|faz|da|de|do) /g,' ').replace(/\s+/g,' ').trim();
  const soSegue=!!resto&&resto.split(' ').every(w=>['como','como faco','sim','quero','pode','ok','claro','quanto','qual','quais','onde','yes','how','si','preco','valor','custa','beleza','certo','e','fazer'].includes(w));
  if(ctx.ultimo&&soSegue&&!sc.some(s=>s[1]>=1&&!['precos'].includes(s[0]))){
    if(ctx.ultimo==='__oferta_recepcao'&&/ (sim|quero|pode|ok|claro|yes|si) /.test(q))return {recepcao:true,id:'recepcao'};
    const COMO=['reservar','minha','cancelar','alterar','checkin','spa','academia','bar','kids','passeio','roomservice','pagamento','transfer','pontos','precos','quartos','lavanderia','late'];
    if(COMO.includes(ctx.ultimo))id=ctx.ultimo==='minha'?'reservar':ctx.ultimo}
  const r=id?iaResposta(id,Object.assign({},ctx,{txt})):null;
  if(r&&id){const fs=iaFacetas(q).filter(f=>!(f==='como'&&id==='reservar'));const partes=fs.map(f=>{try{return iaFacTexto(id,f,ctx)}catch(e){return null}}).filter(Boolean);
    if(partes.length)return Object.assign({},r,{t:partes.join('\n\n'),id})}
  if(r)return Object.assign(r,{id});
  return null}

function ChatIA({noApp}){const {d,me,settings,go}=useApp();const chave='tatuyu_ia2_'+(me?me.id:'visitante');
  const [open,setOpen]=useState(false);const [txt,setTxt]=useState('');const [pensando,setPensando]=useState(false);const [ultimo,setUltimo]=useState(null);
  const [msgs,setMsgs]=useState(()=>{try{return JSON.parse(localStorage.getItem(chave)||'[]')}catch(e){return []}});const box=useRef(null);
  useEffect(()=>{try{setMsgs(JSON.parse(localStorage.getItem(chave)||'[]'))}catch(e){setMsgs([])}},[chave]);
  useEffect(()=>{try{localStorage.setItem(chave,JSON.stringify(msgs.slice(-60)))}catch(e){}if(box.current)box.current.scrollTop=box.current.scrollHeight},[msgs,open,pensando]);
  useEffect(()=>{const f=()=>setOpen(true);window.addEventListener('tatuyu-ia',f);return()=>window.removeEventListener('tatuyu-ia',f)},[]);
  const add=m=>setMsgs(p=>[...p,Object.assign({at:Date.now()},m)]);
  const logado=me&&me.role==='hospede';
  async function paraRecepcao(texto){if(!logado){add({de:'ia',t:iaT('Para falar com uma pessoa da recepção pelo chat, entre na sua conta de hóspede (botão "Minha reserva", no topo do site). A recepção atende 24h.','To chat with a person at reception, sign in to your guest account ("My booking" at the top). Reception is open 24/7.','Para hablar con la recepción, entra en tu cuenta de huésped.'),b:[[iaT('Entrar','Sign in','Entrar'),'estadia']]});return}
    const est=typeof minhaEstadia==='function'?minhaEstadia(d,me):null;
    try{await sendMsg(d,me.id,{guestId:me.id,guestName:me.name,room:est?est.roomNumber:'',unreadStaff:true},{from:'guest',name:me.name,text:'[Pelo assistente] '+(texto||'Quero falar com a recepção.'),at:Date.now()});add({de:'ia',t:iaT('Pronto, passei sua mensagem para a recepção. Uma pessoa da equipe responde em instantes.','Done, I sent your message to reception. Someone will reply shortly.','Listo, pasé tu mensaje a la recepción.'),b:[[iaT('Abrir conversa com a recepção','Open chat with reception','Abrir chat con la recepción'),'chat']]})}
    catch(e){add({de:'ia',t:iaT('Não consegui falar com a recepção agora. Tente de novo em instantes.','I could not reach reception right now. Please try again.','No pude contactar a la recepción.')})}}
  function acao(a){if(a==='recepcao'){const ult=[...msgs].reverse().find(m=>m.de==='eu');return paraRecepcao(ult?ult.t:'')}
    if(a==='reservar'){setOpen(false);if(logado){ls.set('mare_gtab','home');go('hospede');window.dispatchEvent(new CustomEvent('tatuyu-aba',{detail:'home'}))}else{go('');setTimeout(()=>{const el=document.querySelector('input[type=date]');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});else window.scrollTo(0,0)},120)}return}
    if(a==='estadia'||a==='pedidos'||a==='explorar'||a==='chat'){setOpen(false);const tab={estadia:'stay',pedidos:'pedidos',explorar:'explore',chat:'chat'}[a];ls.set('mare_gtab',tab);go('hospede');window.dispatchEvent(new CustomEvent('tatuyu-aba',{detail:tab}));return}
    if(a.startsWith('site:')){setOpen(false);const k=a.slice(5);go('');setTimeout(()=>window.dispatchEvent(new CustomEvent('tatuyu-site-ir',{detail:k})),180);return}
    if(a==='comofunciona'){setOpen(false);go('');setTimeout(()=>window.dispatchEvent(new Event('tatuyu-como-funciona')),180);return}
    if(a==='regras'){setOpen(false);go('');setTimeout(()=>{const b=document.querySelector('button[title="Regras do hotel"]');if(b)b.click()},180);return}
    if(a==='trabalhe'){setOpen(false);go('trabalhe');return}
    if(a==='equipe'){setOpen(false);go('equipe');return}
    if(a.startsWith('lazer:')){setOpen(false);const id=a.slice(6);go('');setTimeout(()=>{window.dispatchEvent(new CustomEvent('tatuyu-lazer',{detail:id}));const el=document.getElementById('lazer');if(el)el.scrollIntoView({behavior:'smooth'})},150)}}
  function enviar(t){t=(t||txt).trim();if(!t||pensando)return;setTxt('');add({de:'eu',t});
    const ultIa=[...msgs].reverse().find(m=>m.de==='ia');const afirma=/^(sim|quero|pode|pode sim|ok|claro|bora|vamos|yes|si|por favor|quero sim)[.!]*$/i.test(iaNorm(t).trim());
    if(afirma&&ultIa&&ultIa.b&&ultIa.b.length){const [l,a]=ultIa.b[0];add({de:'ia',t:iaT('Certo! ','Sure! ','¡Claro! ')+l+'.'});setTimeout(()=>acao(a),400);return}
    setPensando(true);
    setTimeout(()=>{let r=null;try{r=iaResponder(t,{d,me,settings,ultimo})}catch(e){r=null}
      if(r&&r.recepcao){setPensando(false);setUltimo('recepcao');paraRecepcao(t);return}
      if(r){add({de:'ia',t:r.t,b:r.b,as:IA_ROT[r.id]?iaT(...IA_ROT[r.id]):null});setUltimo(r.id||ultimo)}
      else{add({de:'ia',t:iaT('Hum, essa eu não sei responder com certeza. Posso ajudar com reservas, preços, horários, Wi-Fi, café e restaurantes, piscinas, spa, academia, bares, área kids, passeios, pagamento e cancelamento. Ou passo sua pergunta para a recepção, que responde 24h.',
        'Hmm, I am not sure about that one. I can help with bookings, prices, hours, Wi-Fi, food, pools, spa, gym, bars, kids, tours, payment and cancellation. Or I can pass your question to reception (24/7).','No estoy seguro. Puedo ayudar con reservas, precios, horarios, comida, ocio y pagos, o pasar tu pregunta a la recepción.'),b:[[iaT('Passar para a recepção','Send to reception','Pasar a la recepción'),'recepcao'],[iaT('Quero fazer uma reserva','I want to book','Quiero reservar'),'reservar']]});setUltimo('__oferta_recepcao')}
      setPensando(false)},450+Math.random()*400)}
  const ultima=msgs[msgs.length-1];const sug=IA_SUGESTOES.map(s=>[s,(typeof I18N!=='undefined'&&I18N[s]&&iaLang()!=='pt')?I18N[s][iaLang()==='en'?0:1]:s]);
  return html`${open?html`<div className=${'ia-painel'+(noApp?' no-app':'')} role="dialog" aria-label="Assistente virtual">
      <div className="ia-topo"><div className="ia-av"><${Icon} n="sparkle" s=${18}/></div><div className="grow"><div className="b">Assistente Tatuyu</div><div className="tiny" style=${{opacity:.8}}>Assistente virtual · responde na hora</div></div><button className="icon-btn sm" aria-label="Fechar chat" onClick=${()=>setOpen(false)}><${Icon} n="x" s=${16}/></button></div>
      <div className="ia-msgs" ref=${box} aria-live="polite">
        ${!msgs.length?html`<div className="bubble them notranslate" translate="no">${iaT('Olá'+(me&&me.name?', '+me.name.split(' ')[0]:'')+'! Sou o assistente virtual do Hotel Tatuyu. Pergunte o que quiser: reservas, preços, horários, lazer, cardápio, pagamento…','Hi'+(me&&me.name?', '+me.name.split(' ')[0]:'')+'! I am the Hotel Tatuyu virtual assistant. Ask me anything: bookings, prices, hours, leisure, menu, payment…','¡Hola! Soy el asistente virtual del Hotel Tatuyu. Pregúntame lo que quieras.')}</div>`:null}
        ${msgs.map((m,k)=>html`<div key=${k} className=${'bubble '+(m.de==='eu'?'me':'them')+' notranslate'} translate="no">${m.as?html`<span className="ia-assunto">${m.as}</span>`:null}${m.t}${m.b&&m.b.length&&k===msgs.length-1?html`<div className="ia-acoes">${m.b.map(([l,a])=>html`<button type="button" key=${l} className="btn btn-sm" onClick=${()=>acao(a)}>${l}</button>`)}</div>`:null}</div>`)}
        ${pensando?html`<div className="bubble them ia-digitando"><i></i><i></i><i></i></div>`:null}</div>
      ${!ultima||ultima.de==='ia'?html`<div className="ia-sug notranslate" translate="no">${sug.map(([s,l])=>html`<button type="button" key=${s} className="chip" onClick=${()=>enviar(l)}>${l}</button>`)}</div>`:null}
      <form className="row nowrap ia-form" onSubmit=${e=>{e.preventDefault();enviar()}}><label htmlFor="ia-txt" className="sr">Mensagem</label><input id="ia-txt" autoComplete="off" placeholder="Escreva sua pergunta…" value=${txt} onChange=${e=>setTxt(e.target.value)}/><button className="icon-btn" style=${{background:'var(--gold)',borderColor:'var(--gold)',color:'var(--on-gold)'}} aria-label="Enviar"><${Icon} n="send"/></button></form>
      ${msgs.length?html`<button type="button" className="link tiny" style=${{alignSelf:'center',margin:'0 0 8px'}} onClick=${()=>{setMsgs([]);setUltimo(null)}}>Limpar conversa</button>`:null}
    </div>`:null}
    <button type="button" className=${'ia-fab'+(noApp?' no-app':'')+(open?' aberto':'')} aria-label=${open?'Fechar assistente':'Abrir assistente virtual'} onClick=${()=>setOpen(!open)}><${Icon} n=${open?'x':'chat'} s=${26}/></button>`}

if(typeof I18N!=='undefined')(o=>{for(const k in o)I18N[k]=o[k]})({
 'Nome completo de quem vai pagar':['Full name of the payer','Nombre completo de quien paga'],'CPF de quem vai pagar':['CPF of the payer','CPF de quien paga'],'Abrir página do Asaas':['Open Asaas page','Abrir página de Asaas'],'Já paguei, verificar':['I paid, check now','Ya pagué, verificar'],'Preparando o pagamento…':['Preparing payment…','Preparando el pago…'],'✓ Pagamento aprovado pelo Asaas. Agora toque em confirmar para terminar.':['✓ Payment approved by Asaas. Now tap confirm to finish.','✓ Pago aprobado por Asaas. Ahora toca confirmar para terminar.'],'Abrimos a página do Asaas em outra aba. Pague lá e volte para cá: a confirmação aparece sozinha.':['We opened the Asaas page in another tab. Pay there and come back: the confirmation shows up by itself.','Abrimos la página de Asaas en otra pestaña. Paga allí y vuelve: la confirmación aparece sola.'],'Toque no botão abaixo para abrir a página do Asaas.':['Tap the button below to open the Asaas page.','Toca el botón de abajo para abrir la página de Asaas.'],'Cartão cobrado com segurança pelo Asaas (ambiente de testes, sem dinheiro de verdade). Pix e pagar no hotel ainda são simulados nesta versão.':['Card charged securely by Asaas (test environment, no real money). Pix and pay at the hotel are still simulated in this version.','Tarjeta cobrada con seguridad por Asaas (entorno de pruebas, sin dinero real). Pix y pagar en el hotel siguen simulados en esta versión.'],'Cartão cobrado com segurança pelo Asaas. Pix e pagar no hotel ainda são simulados nesta versão.':['Card charged securely by Asaas. Pix and pay at the hotel are still simulated in this version.','Tarjeta cobrada con seguridad por Asaas. Pix y pagar en el hotel siguen simulados en esta versión.'], 'Mostrar CVV':['Show CVV','Mostrar CVV'],'Ocultar CVV':['Hide CVV','Ocultar CVV'],'Como funciona':['How it works','Cómo funciona'],'Ver como funciona':['See how it works','Ver cómo funciona'],'Como funciona o app':['How the app works','Cómo funciona la app'],'1. Reserve':['1. Book','1. Reserva'],'2. Faça o check-in digital':['2. Do the digital check-in','2. Haz el check-in digital'],'3. Abra o quarto pelo celular':['3. Open your room with your phone','3. Abre la habitación con el móvil'],'4. Peça e aproveite':['4. Order and enjoy','4. Pide y disfruta'],'Escolha as datas, veja o preço e as vagas de cada quarto, personalize o quarto se quiser e pague com Pix, cartão (até 6× sem juros) ou na chegada.':['Pick your dates, see each room\'s price and availability, customize it if you like, and pay by Pix, card (up to 6 interest-free installments) or on arrival.','Elige las fechas, mira precios y disponibilidad y paga con Pix, tarjeta o al llegar.'],'Antes de chegar, envie o documento e os dados dos acompanhantes pelo app. Nada de fila na recepção.':['Before arriving, send your ID and your companions\' details in the app. No queue at reception.','Antes de llegar, envía tu documento por la app. Sin filas.'],'Quando o quarto estiver pronto, a chave digital libera no app. Ela também abre a academia, a piscina e o elevador.':['When the room is ready, the digital key unlocks in the app. It also opens the gym, pool and elevator.','Cuando la habitación esté lista, la llave digital se libera en la app.'],'Room service, spa, bares, passeios e área kids pelo app. Ficou com dúvida? Toque no botão redondo do canto e fale com o assistente.':['Room service, spa, bars, tours and kids area in the app. Questions? Tap the round button in the corner to chat with the assistant.','Room service, spa, bares, paseos y área infantil por la app.'],'Anterior':['Previous','Anterior'],'Próximo':['Next','Siguiente'],'Começar':['Get started','Empezar'],'Pausar (K)':['Pause (K)','Pausar (K)'],'Reproduzir (K)':['Play (K)','Reproducir (K)'],'Reproduzir':['Play','Reproducir'],'Ativar som (M)':['Unmute (M)','Activar sonido (M)'],'Desativar som (M)':['Mute (M)','Silenciar (M)'],'Tela cheia (F)':['Full screen (F)','Pantalla completa (F)'],'Sair da tela cheia (F)':['Exit full screen (F)','Salir de pantalla completa (F)'],'Posição do vídeo':['Video position','Posición del video'],'Ativar legendas':['Turn on subtitles','Activar subtítulos'],'Desativar legendas':['Turn off subtitles','Desactivar subtítulos'],'Ativar legendas (C)':['Turn on subtitles (C)','Activar subtítulos (C)'],'Desativar legendas (C)':['Turn off subtitles (C)','Desactivar subtítulos (C)'],'Assista ao vídeo ou veja o passo a passo acima.':['Watch the video or see the steps above.','Mira el video o los pasos de arriba.'],'Não foi possível carregar o vídeo agora. Veja o passo a passo abaixo.':['Could not load the video right now. See the steps below.','No se pudo cargar el video. Mira los pasos abajo.'],'Em breve, um vídeo curto mostrando tudo isso na prática.':['Coming soon: a short video showing all of this in action.','Pronto, un video corto mostrando todo esto.'],'Dados do cartão':['Card details','Datos de la tarjeta'],'Preencher com cartão de teste':['Fill in a test card','Usar tarjeta de prueba'],'Número do cartão':['Card number','Número de la tarjeta'],'Nome impresso no cartão':['Name on card','Nombre en la tarjeta'],'Como está escrito no cartão':['As printed on the card','Como aparece en la tarjeta'],'Validade':['Expiry','Vencimiento'],'Usar outro cartão':['Use another card','Usar otra tarjeta'],'Ambiente de demonstração: nada é cobrado. Use um cartão de teste, nunca um cartão de verdade. O app não guarda o número completo nem o CVV.':['Demo environment: nothing is charged. Use a test card, never a real one. The app never stores the full number or the CVV.','Entorno de demostración: no se cobra nada. Usa una tarjeta de prueba, nunca una real.'],'Escreva o nome e o sobrenome.':['Enter first and last name.','Escribe nombre y apellido.'],'Validade inválida ou cartão vencido.':['Invalid or expired date.','Fecha inválida o vencida.'],'Digite o CVV que fica atrás do cartão.':['Enter the CVV on the back of the card.','Escribe el CVV.'],'Digite o número completo do cartão.':['Enter the full card number.','Escribe el número completo.'],'Número de cartão inválido. Confira os números.':['Invalid card number.','Número inválido.'],'Preencha os dados do cartão para pagar.':['Fill in the card details to pay.','Completa los datos de la tarjeta.'],'Débito ou crédito?':['Debit or credit?','¿Débito o crédito?'],'Crédito':['Credit','Crédito'],'Débito':['Debit','Débito'],'Em quantas vezes? (sem juros)':['How many installments? (interest-free)','¿En cuántas cuotas? (sin intereses)'],
 'Cartão':['Card','Tarjeta'],'Cartão de crédito ou débito':['Credit or debit card','Tarjeta de crédito o débito'],'Crédito em até 6× sem juros ou débito':['Credit up to 6 interest-free installments, or debit','Crédito hasta 6 cuotas sin intereses, o débito'],
 'Assistente Tatuyu':['Tatuyu Assistant','Asistente Tatuyu'],'Assistente virtual · responde na hora':['Virtual assistant · instant replies','Asistente virtual · responde al instante'],'Escreva sua pergunta…':['Type your question…','Escribe tu pregunta…'],
 'Passar para a recepção':['Send to reception','Pasar a la recepción'],'Abrir conversa com a recepção':['Open chat with reception','Abrir chat con la recepción'],'Limpar conversa':['Clear chat','Borrar chat'],
 'Quero fazer uma reserva':['I want to make a booking','Quiero hacer una reserva'],'Preço dos quartos':['Room prices','Precios de las habitaciones'],'Horário do café':['Breakfast hours','Horario del desayuno'],'Senha do Wi-Fi':['Wi-Fi password','Contraseña del Wi-Fi'],'Check-in e check-out':['Check-in and check-out','Check-in y check-out'],'Cardápio de hoje':["Today's menu",'Menú de hoy'],
 'Piscinas e spa':['Pools and spa','Piscinas y spa'],'Formas de pagamento':['Payment methods','Formas de pago'],'Minha reserva':['My booking','Mi reserva'],'Falar com a recepção':['Talk to reception','Hablar con la recepción'],
 'Ops, esta tela teve um problema':['Oops, this screen had a problem','Ups, esta pantalla tuvo un problema'],'Seus dados estão salvos. Toque abaixo para continuar de onde parou.':['Your data is saved. Tap below to continue where you left off.','Tus datos están guardados. Toca abajo para continuar donde estabas.'],
 'Tentar de novo':['Try again','Intentar de nuevo'],'Voltar ao início':['Back to start','Volver al inicio'],
 'Resumo do valor':['Price summary','Resumen del valor'],'Você paga':['You pay','Pagas'],'Personalização do quarto':['Room customization','Personalización de la habitación'],'Pontos do Clube':['Club points','Puntos del Club'],'Toque de novo para cancelar':['Tap again to cancel','Toca de nuevo para cancelar'],'Toque de novo para confirmar':['Tap again to confirm','Toca de nuevo para confirmar'],
 'Agendar personal trainer':['Book a personal trainer','Reservar entrenador personal'],'Personal trainer':['Personal trainer','Entrenador personal'],
 'Quantas pessoas vão?':['How many people are going?','¿Cuántas personas van?'],'Escolha quantas pessoas vão no passeio.':['Choose how many people are going on the tour.','Elige cuántas personas van al paseo.']});
