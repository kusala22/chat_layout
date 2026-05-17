/**
 * WireframePreview
 *
 * Renders a scaled, color-coded preview of the layout using normalized
 * coordinates (nx, ny, nw, nh) so it always reflects the correct positions
 * regardless of artboard dimensions.
 */
export default function WireframePreview({ layout }) {
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];
  const aspectRatio = artboard.height / artboard.width;

  const getNodeColor = (node) => {
    if (node.type === 'image') {
      if (node.name === 'Background.png') return 'rgba(199, 216, 247, 0.75)';
      if (node.name === 'Product.png') return 'rgba(99, 140, 255, 0.55)';
      return 'rgba(160, 190, 230, 0.5)'; // decoration vectors
    }
    if (node.type === 'text') return 'rgba(251, 200, 65, 0.7)';
    if (node.type === 'shape') {
      // Use the actual fill color if available
      const fill = node.style?.visual?.fill?.value;
      return fill || 'rgba(244, 207, 27, 0.85)';
    }
    return '#ddd';
  };

  const getTextColor = (node) => {
    if (node.type === 'shape') return '#5a3a00';
    return '#1a1a2e';
  };

  const getLabel = (node) => {
    if (node.data?.content) {
      return node.data.content.replace(/\n/g, ' ').trim().slice(0, 24);
    }
    return node.name.slice(0, 18);
  };

  const isBackground = (node) => node.nw > 0.9 && node.nh > 0.9;

  return (
    <div className="w-full">
      {/* Canvas container — uses padding trick to maintain aspect ratio */}
      <div
        className="relative w-full border border-gray-200 rounded-xl overflow-hidden bg-gray-50"
        style={{ paddingBottom: `${aspectRatio * 100}%` }}
      >
        {artboard.children.map((id) => {
          const node = layout.nodes[id];
          if (!node) return null;

          const isBg = isBackground(node);
          const isCircle = node.data?.shapeType === 'circle';

          // Label font size: proportional to node width in preview, clamped
          const labelFontSize = Math.max(7, Math.min(11, node.nw * 100));

          return (
            <div
              key={id}
              style={{
                position: 'absolute',
                left: `${node.nx * 100}%`,
                top: `${node.ny * 100}%`,
                width: `${node.nw * 100}%`,
                height: `${node.nh * 100}%`,
                background: getNodeColor(node),
                borderRadius: isCircle ? '50%' : isBg ? '0' : '3px',
                border: isBg ? 'none' : '1px solid rgba(0,0,0,0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              {/* Show label for non-background nodes */}
              {!isBg && (
                <span
                  style={{
                    fontSize: labelFontSize,
                    fontWeight: 600,
                    color: getTextColor(node),
                    padding: '2px 3px',
                    textAlign: 'center',
                    lineHeight: 1.2,
                    wordBreak: 'break-word',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                >
                  {getLabel(node)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap gap-3 justify-center">
        {[
          { label: 'Background', color: 'rgba(199,216,247,0.75)' },
          { label: 'Product', color: 'rgba(99,140,255,0.55)' },
          { label: 'Text', color: 'rgba(251,200,65,0.7)' },
          { label: 'Shape', color: 'rgba(244,207,27,0.85)' },
          { label: 'Decoration', color: 'rgba(160,190,230,0.5)' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5 text-xs text-gray-500">
            <div
              className="w-3 h-3 rounded-sm border border-gray-300"
              style={{ background: l.color }}
            />
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}
