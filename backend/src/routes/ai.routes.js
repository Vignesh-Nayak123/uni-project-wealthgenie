import { Router } from 'express';
import { config } from '../config/env.js';

import { requireAuth } from '../middleware/auth.js';
import { getTutorResponse } from '../services/ai.service.js';

const router = Router();

/**
 * GET /api/ai/status
 * Reports whether optional AI lesson generation is available. The Learn page
 * uses this to explain that curated lessons work without it.
 */
router.get('/status', (req, res) => {
  res.json({
    isConfigured: config.isAiConfigured,
    provider: 'gemini',
    status: config.isAiConfigured ? 'ready' : 'unconfigured',
    message: config.isAiConfigured
      ? 'AI lesson generation is ready.'
      : 'GEMINI_API_KEY is not configured in backend environment.',
  });
});

export function chatHandler(tutor = getTutorResponse) {
  return async (req, res) => {
    const { message, history = [] } = req.body || {};
    const valid = (text, limit) => typeof text === 'string' && text.trim() && text.length <= limit;
    if (!valid(message, 1500) || !Array.isArray(history) || history.length > 8 ||
        history.length % 2 || history.some((turn, i) =>
          turn?.role !== (i % 2 ? 'assistant' : 'user') ||
          !valid(turn.content, i % 2 ? 12000 : 1500))) {
      return res.status(400).json({ error: 'Invalid question or conversation history.' });
    }
    const result = await tutor(message.trim(), history);
    const code = result.status === 'success' ? 200 : result.status === 'unconfigured' ? 503 : 502;
    return res.status(code).json(result);
  };
}

router.post('/chat', requireAuth, chatHandler());

export default router;
