import { useState } from 'react';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import WireframePreview from './components/WireframePreview';
import JsonViewer from './components/JsonViewer';
import LayerPanel from './components/LayerPanel';
import { useLayoutAgent } from './hooks/useLayoutAgent';

const TABS = [
  { id: 'preview', label: 'Wireframe' },
  { id: 'layers', label: 'Layers' },
  { id: 'json', label: 'JSON' },
];

export default function App() {
  const { layout, messages, loading, sendMessage, resetLayout } = useLayoutAgent();
  const [activeTab, setActiveTab] = useState('preview');

  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];
  const showSuggestions = messages.length <= 2;

  const dims = `${Math.round(artboard.width)} × ${Math.round(artboard.height)}`;
  const preset = artboard.data?.preset || 'custom';

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* ── Header ── */}
      <header className="h-14 bg-white border-b border-gray-200 px-6 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            L
          </div>
          <div>
            <span className="text-sm font-semibold text-gray-900">Layout Agent</span>
            <span className="ml-2 text-xs text-gray-400">Chat-based design transformer</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
            <span className="font-mono">{dims}px</span>
            <span className="text-gray-300">|</span>
            <span>{preset}</span>
          </div>
          <button
            onClick={resetLayout}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            ↺ Reset
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Chat panel */}
        <aside className="w-80 flex flex-col bg-white border-r border-gray-200 flex-shrink-0">
          <ChatWindow messages={messages} loading={loading} />
          <ChatInput onSend={sendMessage} loading={loading} showSuggestions={showSuggestions} />
        </aside>

        {/* Right: Preview / Layers / JSON */}
        <main className="flex-1 flex flex-col overflow-hidden p-5 gap-4">
          {/* Tab bar */}
          <div className="flex items-center justify-between flex-shrink-0">
            <div className="flex gap-0.5 bg-gray-100 rounded-lg p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-sm px-4 py-1.5 rounded-md font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Change count badge */}
            {messages.filter((m) => m.role === 'user').length > 0 && (
              <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full font-medium">
                {messages.filter((m) => m.role === 'user').length} change
                {messages.filter((m) => m.role === 'user').length !== 1 ? 's' : ''} applied
              </span>
            )}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-auto">
            {activeTab === 'preview' && (
              <div className="max-w-sm mx-auto">
                <WireframePreview layout={layout} />
              </div>
            )}

            {activeTab === 'layers' && (
              <div className="max-w-lg mx-auto">
                <LayerPanel layout={layout} />
              </div>
            )}

            {activeTab === 'json' && (
              <div className="max-w-3xl mx-auto">
                <JsonViewer layout={layout} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
