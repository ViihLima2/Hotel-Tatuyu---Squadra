/* Hotel Tatuyu: ligação segura com o Asaas (pagamento com cartão).
   Roda no servidor do Vercel, nunca no navegador. A chave do Asaas fica escondida
   nas configurações do projeto (Environment Variables > ASAAS_API_KEY) e não aparece no site.
   O número do cartão nunca passa por aqui: o hóspede digita o cartão na página segura do Asaas.

   GET  /api/asaas?acao=saude            -> diz se o Asaas está configurado (sem mostrar a chave)
   POST /api/asaas  {acao:'cobrar',...}  -> cria a cobrança e devolve o link da página de pagamento
   GET  /api/asaas?acao=status&id=pay_x  -> diz se a cobrança já foi paga */

const CHAVE = process.env.ASAAS_API_KEY || '';
// chave de produção começa com $aact_prod_; qualquer outra usa o ambiente de testes (sandbox)
const PRODUCAO = /_prod_/.test(CHAVE) || process.env.ASAAS_AMBIENTE === 'producao';
const BASE = PRODUCAO ? 'https://api.asaas.com/v3' : 'https://api-sandbox.asaas.com/v3';

async function asaas(caminho, opcoes) {
  const r = await fetch(BASE + caminho, Object.assign({}, opcoes, {
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'HotelTatuyu', access_token: CHAVE }
  }));
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (j.errors && j.errors[0] && j.errors[0].description) || ('Asaas respondeu ' + r.status);
    const e = new Error(msg); e.status = r.status; throw e;
  }
  return j;
}

const so = v => String(v == null ? '' : v);
const digitos = v => so(v).replace(/\D/g, '');
const hojeBrasil = () => new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
const PAGO = ['CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH'];

async function cliente(c) {
  const cpf = digitos(c.cpf);
  if (cpf.length !== 11 && cpf.length !== 14) throw Object.assign(new Error('CPF inválido.'), { status: 400 });
  const achou = await asaas('/customers?cpfCnpj=' + cpf + '&limit=1', { method: 'GET' });
  if (achou.data && achou.data[0]) return achou.data[0].id;
  const novo = await asaas('/customers', {
    method: 'POST',
    body: JSON.stringify({
      name: so(c.nome).slice(0, 80) || 'Hóspede',
      cpfCnpj: cpf,
      email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(so(c.email)) ? so(c.email).slice(0, 120) : undefined,
      mobilePhone: digitos(c.fone).slice(0, 11) || undefined,
      notificationDisabled: true
    })
  });
  return novo.id;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  const corpo = (req.body && typeof req.body === 'object') ? req.body : {};
  const acao = q.acao || corpo.acao;
  try {
    if (acao === 'saude') return res.status(200).json({ ok: !!CHAVE, ambiente: PRODUCAO ? 'producao' : 'testes' });
    if (!CHAVE) return res.status(503).json({ erro: 'Pagamento pelo Asaas ainda não configurado.' });

    if (acao === 'cobrar' && req.method === 'POST') {
      const valor = Math.round(Number(corpo.valor) * 100) / 100;
      const parcelas = Math.min(6, Math.max(1, parseInt(corpo.parcelas, 10) || 1));
      if (!(valor >= 5 && valor <= 200000)) return res.status(400).json({ erro: 'Valor inválido.' });
      const debito = corpo.tipo === 'debito';
      const pagamento = {
        customer: await cliente(corpo.cliente || {}),
        // crédito: só cartão de crédito, com parcelas. débito: a página do Asaas mostra as formas liberadas na conta.
        billingType: debito ? 'UNDEFINED' : 'CREDIT_CARD',
        dueDate: hojeBrasil(),
        description: so(corpo.descricao).slice(0, 200) || 'Reserva Hotel Tatuyu',
        externalReference: so(corpo.ref).replace(/[^\w-]/g, '').slice(0, 60) || undefined
      };
      if (!debito && parcelas > 1) { pagamento.installmentCount = parcelas; pagamento.totalValue = valor; }
      else pagamento.value = valor;
      const p = await asaas('/payments', { method: 'POST', body: JSON.stringify(pagamento) });
      return res.status(200).json({ id: p.id, link: p.invoiceUrl, status: p.status, ambiente: PRODUCAO ? 'producao' : 'testes' });
    }

    if (acao === 'status') {
      const id = so(q.id);
      if (!/^pay_[A-Za-z0-9]{6,40}$/.test(id)) return res.status(400).json({ erro: 'Cobrança inválida.' });
      const p = await asaas('/payments/' + id, { method: 'GET' });
      return res.status(200).json({
        id: p.id, status: p.status, pago: PAGO.includes(p.status),
        valor: p.installment ? null : p.value, bandeira: (p.creditCard && p.creditCard.creditCardBrand) || null,
        final: (p.creditCard && p.creditCard.creditCardNumber) || null
      });
    }

    return res.status(400).json({ erro: 'Ação desconhecida.' });
  } catch (e) {
    return res.status(e.status && e.status < 500 ? e.status : 502).json({ erro: e.message || 'Falha ao falar com o Asaas.' });
  }
};
