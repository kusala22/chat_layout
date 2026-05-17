import { useState } from 'react';

export default function JsonViewer({ layout }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const json = JSON.stringify(layout, null, 2);
  const nodeCount = Object.keys(layout.nodes).length;
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(json).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gray-50 cursor-pointer select-none hover:bg-gray-100 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-indigo-500 font-bold">{'{}'}</span>
          <span className="text-sm font-medium text-gray-700">Layout JSON</span>
          <span className="text-xs text-gray-400 font-mono">
            {Math.round(artboard.width)}×{Math.round(artboard.height)} · {nodeCount} nodes
          </span>
        </div>
        <div className="flex items-center gap-2">
          {open && (
            <button
              onClick={handleCopy}
              className="text-xs px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy JSON'}
            </button>
          )}
          <span className="text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Body */}
      {open && (
        <pre className="overflow-auto max-h-[500px] p-4 text-xs font-mono text-gray-700 bg-white leading-relaxed">
          {json}
        </pre>
      )}
    </div>
  );
}
