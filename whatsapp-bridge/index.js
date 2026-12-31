const express = require('express');
const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');

const PORT = process.env.PORT || 3001;
const app = express();
app.use(express.json());

let isReady = false;

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: './.wwebjs_auth' }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => {
  console.log('\n====================================================');
  console.log('Scan this QR code ONCE with your WhatsApp mobile app:');
  console.log('====================================================\n');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  isReady = true;
  console.log('\nWhatsApp Bridge is READY! Session saved in .wwebjs_auth');
});

client.on('disconnected', (reason) => {
  isReady = false;
  console.log('WhatsApp disconnected:', reason);
});

app.get('/health', (_req, res) => {
  res.json({ status: isReady ? 'ready' : 'waiting_qr' });
});

app.post('/send-message', async (req, res) => {
  if (!isReady) {
    return res.status(503).json({
      error: 'WhatsApp Bridge is not ready yet. Scan the QR code in the bridge terminal first.',
    });
  }

  const { phone, message } = req.body || {};
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits || !message) {
    return res.status(400).json({ error: 'phone and message are required.' });
  }

  try {
    const chatId = `${digits}@c.us`;
    await client.sendMessage(chatId, String(message));
    return res.json({ success: true, to: digits });
  } catch (err) {
    console.error('Failed to send WhatsApp message:', err);
    return res.status(500).json({ error: err.message || 'Failed to send message' });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Nav Jyoti WhatsApp Bridge listening on http://127.0.0.1:${PORT}`);
  client.initialize();
});
