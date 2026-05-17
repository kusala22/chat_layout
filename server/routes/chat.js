import { Router } from 'express';
import { callLLM } from '../services/llmService.js';
import { buildSystemPrompt } from '../prompts/systemPrompt.js';
import { validateLayout } from '../utils/jsonValidator.js';
import { resizeArtboard } from '../services/layoutTransforms.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { message, layout, history = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: '"message" is required and must be a string' });
    }
    if (!layout || typeof layout !== 'object') {
      return res.status(400).json({ error: '"layout" is required and must be an object' });
    }

    const systemPrompt = buildSystemPrompt(layout);
    const result = await callLLM(systemPrompt, history, message);

    // Validate shape of returned layout
    validateLayout(result.updatedLayout);

    // Safety pass: if artboard dimensions changed, re-run deterministic resize
    // to guarantee all absolute coordinates are mathematically correct
    const rootId = result.updatedLayout.rootNodes[0];
    const newArtboard = result.updatedLayout.nodes[rootId];
    const origArtboard = layout.nodes[layout.rootNodes[0]];

    const dimensionsChanged =
      Math.round(newArtboard.width) !== Math.round(origArtboard.width) ||
      Math.round(newArtboard.height) !== Math.round(origArtboard.height);

    const finalLayout = dimensionsChanged
      ? resizeArtboard(result.updatedLayout, newArtboard.width, newArtboard.height)
      : result.updatedLayout;

    return res.json({
      updatedLayout: finalLayout,
      explanation: result.explanation,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
