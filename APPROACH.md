# Approach

## How the system prompt is structured

The system prompt is the core of the agent. It is rebuilt on every request with the current layout JSON injected at the end, ensuring the model always reasons over the live state rather than the original. It teaches the model four things:

1. **The coordinate system** — every node has both absolute (x, y, width, height) and normalized (nx, ny, nw, nh) values that must stay in sync. The prompt defines the exact formulas for keeping them consistent.

2. **Semantic roles** — the model cannot know from node names alone what "the headline" or "the badge" means. The prompt maps names and content patterns to semantic roles (HEADLINE, DISCOUNT BADGE, BADGE BG, etc.) so vague instructions resolve to the right nodes.

3. **Transformation rules** — for each common operation (aspect ratio conversion, move to top, resize, color change), the prompt gives the exact normalized math. This avoids the model guessing at pixel values.

4. **Grouped operations** — the badge is visually one element but is actually two nodes (a circle shape and a text node). The prompt instructs the model to move/resize both simultaneously and preserve their relative offset.

## How JSON transformations are handled safely

There are two layers of protection:

**Layer 1 — LLM output validation.** After every API call, `jsonValidator.js` checks that the returned layout has `rootNodes`, `nodes`, all children present, and required coordinate fields on every node. If any check fails, an error is returned to the user rather than a corrupted layout being applied.

**Layer 2 — Deterministic safety pass.** `layoutTransforms.js` contains pure math functions (`resizeArtboard`, `moveNode`, `resizeNode`). After an aspect ratio conversion, the backend re-runs `resizeArtboard` with the new dimensions. This guarantees absolute coordinates are mathematically correct even if the LLM made a rounding error.

## How conversation context is maintained

The last six messages are passed to every API call as the `messages` history array. This lets the model resolve follow-up references like "it", "that element", "make it bigger". Six messages is a practical balance between context depth and token cost — enough for multi-step workflows without bloating the prompt.

## Trade-offs and what I'd improve with more time

**Trade-off: LLM returns full JSON.** Having the model return the complete updated layout (rather than a structured action object) is simpler to implement and handles open-ended instructions well. The downside is higher token usage and occasional JSON drift. With more time, I'd implement a hybrid: the model returns a compact action object (`{ action: "move", nodeId: "...", direction: "top" }`), the backend executes it deterministically, and the LLM only returns full JSON for complex compound changes.

**Trade-off: No real-time streaming.** The response is returned all at once. Streaming the explanation while the JSON processes in the background would improve perceived responsiveness.

**What I'd add:** A change history / undo stack so users can step back through transformations. A node click handler in the wireframe so users can tap a layer to reference it in the next instruction. And a diff view in the JSON panel to highlight which fields changed.
