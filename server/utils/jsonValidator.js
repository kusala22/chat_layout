/**
 * Validates that the layout returned by the LLM has the correct structure.
 * Throws descriptive errors — never silently passes invalid layouts.
 *
 * @param {any} layout
 * @returns {true}
 * @throws {Error}
 */
export function validateLayout(layout) {
  if (!layout || typeof layout !== 'object' || Array.isArray(layout)) {
    throw new Error('Layout must be a plain object');
  }

  if (!Array.isArray(layout.rootNodes) || layout.rootNodes.length === 0) {
    throw new Error('Layout.rootNodes must be a non-empty array');
  }

  if (!layout.nodes || typeof layout.nodes !== 'object' || Array.isArray(layout.nodes)) {
    throw new Error('Layout.nodes must be a plain object');
  }

  // Check every root node exists and has required artboard fields
  for (const id of layout.rootNodes) {
    const root = layout.nodes[id];
    if (!root) throw new Error(`Root node "${id}" is missing from layout.nodes`);
    if (root.type !== 'artboard') throw new Error(`Root node "${id}" must have type "artboard"`);
    if (!Array.isArray(root.children)) throw new Error(`Artboard "${id}" must have a children array`);
    if (typeof root.width !== 'number' || typeof root.height !== 'number') {
      throw new Error(`Artboard "${id}" must have numeric width and height`);
    }
  }

  // Validate every child node has required coordinate fields
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];

  for (const childId of artboard.children) {
    const node = layout.nodes[childId];
    if (!node) throw new Error(`Child node "${childId}" is listed in children but missing from nodes`);

    const requiredFields = ['id', 'type', 'nx', 'ny', 'nw', 'nh'];
    for (const field of requiredFields) {
      if (node[field] == null) {
        throw new Error(`Node "${childId}" is missing required field "${field}"`);
      }
    }

    if (typeof node.nx !== 'number') throw new Error(`Node "${childId}".nx must be a number`);
    if (typeof node.ny !== 'number') throw new Error(`Node "${childId}".ny must be a number`);
    if (typeof node.nw !== 'number') throw new Error(`Node "${childId}".nw must be a number`);
    if (typeof node.nh !== 'number') throw new Error(`Node "${childId}".nh must be a number`);
  }

  return true;
}
