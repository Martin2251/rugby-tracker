import 'dotenv/config';
import { WebSocketServer, WebSocket } from 'ws';
import axios from 'axios';
import type { RugbyGame } from './types.js';

const PORT = 8081; // Sticking to 8081 for Mac compatibility
const API_KEY = process.env.RUGBY_API_KEY;

const wss = new WebSocketServer({ port: PORT });

async function getRugbyData() {
  try {
    // 1. Try Live first
    const liveReq = await axios.get('https://v1.rugby.api-sports.io/games', {
      params: { live: 'all' },
      headers: { 'x-apisports-key': API_KEY, 'x-rapidapi-host': 'v1.rugby.api-sports.io' }
    });

    if (liveReq.data.response?.length > 0) {
      return { isLive: true, games: liveReq.data.response };
    }

    // 2. Fallback to Schedule (Today)
    const today = new Date().toISOString().split('T')[0];
    const schedReq = await axios.get('https://v1.rugby.api-sports.io/games', {
      params: { date: today },
      headers: { 'x-apisports-key': API_KEY, 'x-rapidapi-host': 'v1.rugby.api-sports.io' }
    });

    return { isLive: false, games: schedReq.data.response || [] };
  } catch (error) {
    console.error("Fetch Error:", error);
    return { isLive: false, games: [] };
  }
}

wss.on('connection', async (ws: WebSocket) => {
  console.log('✅ Client connected');

  const sendPayload = async () => {
    const data = await getRugbyData();
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  };

  sendPayload();
  const interval = setInterval(sendPayload, 30000); // 30s updates
  ws.on('close', () => clearInterval(interval));
});

console.log(`🏉 Server live on ws://localhost:${PORT}`);