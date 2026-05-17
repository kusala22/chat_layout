/**
 * Deterministic layout transformation helpers.
 *
 * These implement the math precisely so the LLM doesn't have to.
 * They are used:
 *   1. As a safety pass after LLM updates (e.g. to fix absolute coords after resize)
 *   2. Standalone if you want to intercept known patterns before hitting the LLM
 *
 * ALL functions are pure — they deep-clone the layout and never mutate the input.
 */

/**
 * Resize the artboard to new dimensions and recompute every child's
 * absolute coordinates from their normalized values.
 *
 * Normalized values (nx, ny, nw, nh) are intentionally left unchanged —
 * they act as the source of truth.
 *
 * @param {object} layout
 * @param {number} newWidth
 * @param {number} newHeight
 * @returns {object} updated layout
 */
export function resizeArtboard(layout, newWidth, newHeight) {
  const updated = structuredClone(layout);
  const rootId = updated.rootNodes[0];
  const artboard = updated.nodes[rootId];

  artboard.width = newWidth;
  artboard.height = newHeight;

  artboard.children.forEach((childId) => {
    const node = updated.nodes[childId];
    if (!node) return;

    node.x = node.nx * newWidth;
    node.y = node.ny * newHeight;
    node.width = node.nw * newWidth;
    node.height = node.nh * newHeight;

    // Recompute font size from ratio if present
    if (node.fontSizeRatio != null && node.style?.visual?.fontSize != null) {
      node.style.visual.fontSize = Math.round(node.fontSizeRatio * newWidth);
    }
  });

  return updated;
}

/**
 * Move a node to a named position or nudge it in a direction.
 *
 * direction: 'top' | 'bottom' | 'center-h' | 'center-v' |
 *            'up' | 'down' | 'left' | 'right'
 *
 * @param {object} layout
 * @param {string} nodeId
 * @param {string} direction
 * @param {number} [step=0.08]  nudge amount in normalized units (for up/down/left/right)
 * @returns {object} updated layout
 */
export function moveNode(layout, nodeId, direction, step = 0.08) {
  const updated = structuredClone(layout);
  const rootId = updated.rootNodes[0];
  const artboard = updated.nodes[rootId];
  const node = updated.nodes[nodeId];

  if (!node) throw new Error(`Node "${nodeId}" not found`);

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  switch (direction) {
    case 'top':
      node.ny = 0.02;
      break;
    case 'bottom':
      node.ny = clamp(1 - node.nh - 0.02, 0, 1 - node.nh);
      break;
    case 'center-h':
      node.nx = 0.5 - node.nw / 2;
      break;
    case 'center-v':
      node.ny = 0.5 - node.nh / 2;
      break;
    case 'up':
      node.ny = clamp(node.ny - step, 0, 1 - node.nh);
      break;
    case 'down':
      node.ny = clamp(node.ny + step, 0, 1 - node.nh);
      break;
    case 'left':
      node.nx = clamp(node.nx - step, 0, 1 - node.nw);
      break;
    case 'right':
      node.nx = clamp(node.nx + step, 0, 1 - node.nw);
      break;
    default:
      throw new Error(`Unknown direction: "${direction}"`);
  }

  node.x = node.nx * artboard.width;
  node.y = node.ny * artboard.height;

  return updated;
}

/**
 * Scale a node's size by a multiplier, keeping its center point fixed.
 * Also scales fontSize for text nodes.
 *
 * @param {object} layout
 * @param {string} nodeId
 * @param {number} scale   e.g. 1.3 = 30% bigger, 0.75 = 25% smaller
 * @returns {object} updated layout
 */
export function resizeNode(layout, nodeId, scale) {
  const updated = structuredClone(layout);
  const rootId = updated.rootNodes[0];
  const artboard = updated.nodes[rootId];
  const node = updated.nodes[nodeId];

  if (!node) throw new Error(`Node "${nodeId}" not found`);

  // Preserve the center
  const centerX = node.x + node.width / 2;
  const centerY = node.y + node.height / 2;

  // Scale normalized dimensions
  node.nw = Math.max(0.01, Math.min(1.5, node.nw * scale));
  node.nh = Math.max(0.01, Math.min(1.5, node.nh * scale));

  // Recompute absolutes
  node.width = node.nw * artboard.width;
  node.height = node.nh * artboard.height;
  node.x = centerX - node.width / 2;
  node.y = centerY - node.height / 2;
  node.nx = node.x / artboard.width;
  node.ny = node.y / artboard.height;

  // Scale font size if applicable
  if (node.style?.visual?.fontSize != null) {
    node.style.visual.fontSize = Math.round(node.style.visual.fontSize * scale);
    if (node.fontSizeRatio != null) {
      node.fontSizeRatio = node.style.visual.fontSize / artboard.width;
    }
  }

  return updated;
}

/**
 * Common aspect ratio presets (width x height at 1080 base).
 */
export const ASPECT_RATIOS = {
  '1:1':  { width: 1080, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '16:9': { width: 1920, height: 1080 },
  '4:5':  { width: 1080, height: 1350 },
  '4:3':  { width: 1440, height: 1080 },
};
