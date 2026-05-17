const TYPE_STYLES = {
  text:  'bg-yellow-50 text-yellow-700 border-yellow-200',
  image: 'bg-blue-50 text-blue-700 border-blue-200',
  shape: 'bg-orange-50 text-orange-700 border-orange-200',
};

export default function LayerPanel({ layout }) {
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];

  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-1 pb-1">
        Layers ({artboard.children.length})
      </p>
      {artboard.children.map((id) => {
        const node = layout.nodes[id];
        if (!node) return null;

        const label = node.data?.content
          ? node.data.content.replace(/\n/g, ' ').trim().slice(0, 32)
          : node.name;

        const typeClass = TYPE_STYLES[node.type] || 'bg-gray-50 text-gray-600 border-gray-200';

        const position = `(${Math.round(node.nx * 100)}%, ${Math.round(node.ny * 100)}%)`;
        const size = `${Math.round(node.nw * 100)}% × ${Math.round(node.nh * 100)}%`;

        return (
          <div
            key={id}
            className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-lg bg-white border border-gray-100 hover:border-gray-200 transition-colors group"
          >
            <div className="min-w-0">
              <p className="text-gray-800 font-medium truncate">{label}</p>
              <p className="text-gray-400 font-mono text-[10px] mt-0.5">
                {position} · {size}
                {node.style?.visual?.fontSize && ` · ${node.style.visual.fontSize}px`}
              </p>
            </div>
            <span
              className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium border ${typeClass}`}
            >
              {node.type}
            </span>
          </div>
        );
      })}
    </div>
  );
}
