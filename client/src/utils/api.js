import axios from 'axios';

// Vite proxy routes /api → http://localhost:3001 in dev.
// In production, set VITE_API_URL in the build environment.
const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // LLM calls can take a while
});

/**
 * Send a chat instruction to the layout agent.
 *
 * @param {{ message: string, layout: object, history: Array }} params
 * @returns {{ updatedLayout: object, explanation: string }}
 */
export async function sendChatMessage({ message, layout, history }) {
  const { data } = await api.post('/api/chat', { message, layout, history });
  return data;
}

export default api;
