import { useState } from 'react';

const SUGGESTIONS = [
  'Convert this design to 9:16',
  'Move the headline to the top',
  'Make the headline smaller',
  'Move the offer badge higher',
  'Keep the product large',
  'Change the headline color to red',
  'Make the discount badge bigger',
  'Center the product horizontally',
];

export default function ChatInput({ onSend, loading, showSuggestions }) {
  const [value, setValue] = useState('');

  const handleSend = () => {
    if (!value.trim() || loading) return;
    onSend(value.trim());
    setValue('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (text) => {
    if (loading) return;
    onSend(text);
  };

  return (
    <div className="border-t border-gray-200 bg-white px-3 pt-3 pb-4 space-y-2.5">
      {/* Quick suggestions — shown only at the start */}
      {showSuggestions && (
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              disabled={loading}
              className="text-xs px-2.5 py-1 rounded-full border border-gray-200 text-gray-600 bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="flex gap-2 items-end">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={loading}
          placeholder="Describe a layout change… (Enter to send)"
          rows={2}
          className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50 transition"
        />
        <button
          onClick={handleSend}
          disabled={loading || !value.trim()}
          className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          {loading ? '…' : 'Send'}
        </button>
      </div>
    </div>
  );
}
