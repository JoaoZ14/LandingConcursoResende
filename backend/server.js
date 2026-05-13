require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');
const axios = require('axios');
const path = require('path');

const app = express();
app.use(express.json());

// Serve a landing page (index.html) na raiz do projeto
app.use(express.static(path.join(__dirname, '..')));

// ===== CONFIGURAÇÃO =====
const ASAAS_API_URL = process.env.ASAAS_SANDBOX === 'true'
  ? 'https://sandbox.asaas.com/api/v3'
  : 'https://api.asaas.com/api/v3';

const EVENTOS_PAGAMENTO = ['PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED'];

// ===== NODEMAILER =====
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ===== FUNÇÕES AUXILIARES =====

async function buscarDadosCliente(customerId) {
  const { data } = await axios.get(`${ASAAS_API_URL}/customers/${customerId}`, {
    headers: { access_token: process.env.ASAAS_API_KEY },
  });
  return { email: data.email, nome: data.name };
}

function gerarEmailHtml(nome, downloadUrl) {
  const primeiroNome = nome ? nome.split(' ')[0] : 'candidato(a)';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Seu Gabarita Resende chegou!</title>
</head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F3F4F6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#0D2B5E,#1A3C8F);padding:36px 40px;text-align:center;">
              <p style="margin:0 0 4px;color:rgba(255,255,255,0.7);font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">Prefeitura de Resende</p>
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:900;letter-spacing:-0.02em;">
                Gabarita<span style="color:#F59E0B;">Resende</span>
              </h1>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h2 style="margin:0 0 16px;color:#0D2B5E;font-size:22px;font-weight:800;">
                Olá, ${primeiroNome}! Seu ebook chegou.
              </h2>
              <p style="margin:0 0 16px;color:#374151;font-size:15px;line-height:1.7;">
                Obrigado pela sua compra! O seu acesso ao <strong>Gabarita Resende</strong> está confirmado.
                Clique no botão abaixo para baixar o seu ebook em PDF.
              </p>
              <p style="margin:0 0 32px;color:#374151;font-size:15px;line-height:1.7;">
                Salve o arquivo no seu celular ou computador para acessar a qualquer momento,
                mesmo sem internet.
              </p>

              <!-- BOTÃO DE DOWNLOAD -->
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 32px;">
                <tr>
                  <td style="background:#F59E0B;border-radius:99px;">
                    <a href="${downloadUrl}"
                       style="display:inline-block;padding:16px 40px;color:#0D2B5E;font-size:16px;font-weight:800;text-decoration:none;border-radius:99px;">
                      Baixar o Gabarita Resende (PDF)
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;color:#6B7280;font-size:13px;text-align:center;">
                Se o botão não funcionar, copie e cole este link no navegador:
              </p>
              <p style="margin:0 0 32px;color:#2563EB;font-size:13px;text-align:center;word-break:break-all;">
                <a href="${downloadUrl}" style="color:#2563EB;">${downloadUrl}</a>
              </p>

              <!-- DICAS -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#EFF6FF;border-radius:12px;padding:24px;">
                <tr>
                  <td style="padding:0 24px;">
                    <p style="margin:0 0 12px;color:#1A3C8F;font-size:14px;font-weight:700;">Dicas para começar:</p>
                    <p style="margin:0 0 8px;color:#374151;font-size:14px;">&#x2192; Leia o cronograma de estudos antes de qualquer módulo</p>
                    <p style="margin:0 0 8px;color:#374151;font-size:14px;">&#x2192; Resolva os exercícios sem olhar o gabarito primeiro</p>
                    <p style="margin:0;color:#374151;font-size:14px;">&#x2192; Use o simulado final para medir seu progresso</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- GARANTIA -->
          <tr>
            <td style="padding:0 40px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #D1FAE5;border-radius:10px;padding:16px;">
                <tr>
                  <td style="padding:0 16px;">
                    <p style="margin:0 0 4px;color:#059669;font-size:13px;font-weight:700;">Garantia de 7 dias</p>
                    <p style="margin:0;color:#374151;font-size:13px;line-height:1.6;">
                      Não ficou satisfeito? Responda este e-mail em até 7 dias e devolvemos 100% do valor pago.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#F9FAFB;padding:24px 40px;text-align:center;border-top:1px solid #E5E7EB;">
              <p style="margin:0 0 4px;color:#9CA3AF;font-size:12px;">
                &copy; 2025 Gabarita Resende &middot; Todos os direitos reservados
              </p>
              <p style="margin:0;color:#9CA3AF;font-size:12px;">
                Este produto é um ebook digital (PDF). Não é produto oficial da Prefeitura de Resende.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function enviarEmailEbook(email, nome) {
  await transporter.sendMail({
    from: `"${process.env.SENDER_NAME || 'Gabarita Resende'}" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Seu Gabarita Resende chegou! Baixe agora',
    html: gerarEmailHtml(nome, process.env.PDF_DOWNLOAD_URL),
  });
}

// ===== WEBHOOK ASAAS =====
app.post('/webhook/asaas', async (req, res) => {
  const tokenRecebido = req.headers['asaas-access-token'];

  if (tokenRecebido !== process.env.ASAAS_WEBHOOK_TOKEN) {
    console.warn('[webhook] Token inválido recebido:', tokenRecebido);
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { event, payment } = req.body;

  console.log(`[webhook] Evento recebido: ${event} | Pagamento: ${payment?.id}`);

  if (!EVENTOS_PAGAMENTO.includes(event)) {
    return res.status(200).json({ ok: true, skipped: true });
  }

  if (!payment?.customer) {
    console.error('[webhook] Payload sem customer ID');
    return res.status(400).json({ error: 'Missing customer ID' });
  }

  try {
    const { email, nome } = await buscarDadosCliente(payment.customer);

    if (!email) {
      console.error(`[webhook] Cliente ${payment.customer} sem e-mail cadastrado`);
      return res.status(200).json({ ok: false, reason: 'No customer email' });
    }

    await enviarEmailEbook(email, nome);

    console.log(`[webhook] Ebook enviado com sucesso para ${email}`);
    return res.status(200).json({ ok: true });

  } catch (err) {
    console.error('[webhook] Erro ao processar pagamento:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ===== HEALTHCHECK =====
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===== START =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Modo: ${process.env.ASAAS_SANDBOX === 'true' ? 'SANDBOX' : 'PRODUÇÃO'}`);
});
