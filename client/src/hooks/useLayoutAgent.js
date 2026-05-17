import { useState, useCallback } from 'react';
import { sendChatMessage } from '../utils/api';
import initialLayout from '../data/initialLayout.json';

const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! I'm your layout agent. Tell me how to transform this Instagram design — try \"Convert to 9:16\", \"Move the headline to the top\", or \"Make the offer badge bigger\".",
};

export function useLayoutAgent() {
  const [layout, setLayout] = useState(initialLayout);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(
    async (text) => {
      const userMessage = text.trim();
      if (!userMessage || loading) return;

      // Optimistically append user message
      setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
      setLoading(true);
      setError(null);

      try {
        const { updatedLayout, explanation } = await sendChatMessage({
          message: userMessage,
          layout,
          // Pass last 6 messages for follow-up context (excludes welcome)
          history: messages.slice(-6),
        });

        setLayout(updatedLayout);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: explanation },
        ]);
      } catch (err) {
        const msg =
          err.response?.data?.error ||
          err.message ||
          'Something went wrong. Please try again.';
        setError(msg);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `Sorry, I ran into an issue: ${msg}` },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [layout, messages, loading]
  );

  const resetLayout = useCallback(() => {
    setLayout(initialLayout);
    setMessages([
      WELCOME_MESSAGE,
      { role: 'assistant', content: 'Layout reset to original. What would you like to change?' },
    ]);
    setError(null);
  }, []);

  return { layout, messages, loading, error, sendMessage, resetLayout };
}
