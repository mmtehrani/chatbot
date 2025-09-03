const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

async function mockLLM(prompt) {
  return `Echo: ${prompt}`;
}

app.post('/chat', async (req, res) => {
  try {
    const { prompt } = req.body;

    // validation
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'prompt is required' });
    }
    const response = await mockLLM(prompt);
    return res.json({ response });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/ws' });

wss.on('connection', (socket) => {
  console.info('WS client connected');

  socket.on('message', (msg) => {
    console.info('client:', msg.toString());
  });

  socket.on('close', () => console.info('WS client disconnected'));
});

function broadcast(obj) {
  const data = JSON.stringify(obj);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

setInterval(() => {
  const sample = {
    label: ['a', 'b', 'c', 'd'][Math.floor(Math.random() * 4)],
    confidence: parseFloat((Math.random() * 0.5 + 0.5).toFixed(3)), 
  };
  broadcast(sample);
}, 2000);

server.listen(4000, () => {
  console.log(`Server running on http://localhost:4000`);
});
