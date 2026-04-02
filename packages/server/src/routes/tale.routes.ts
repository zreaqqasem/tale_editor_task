import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { getSuggestions, applyDecisions, AppError } from '../services/ai.service';

const router = Router();

const SuggestBody = z.object({
  text: z.string().min(1, 'Text is required').max(1000, 'Text must be 1000 characters or less'),
});

const DecisionSchema = z.object({
  id: z.string(),
  action: z.enum(['approve', 'reject']),
  original: z.string(),
  proposed: z.string(),
});

const ApplyBody = z.object({
  text: z.string().min(1, 'Text is required'),
  decisions: z.array(DecisionSchema),
});

const SubmitBody = z.object({
  text: z.string().min(1, 'Text is required'),
});

router.post('/suggest', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = SuggestBody.parse(req.body);
    const result = await getSuggestions(body.text);
    res.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

router.post('/apply', (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = ApplyBody.parse(req.body);
    const result = applyDecisions(body.text, body.decisions);
    res.json({ text: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    next(err);
  }
});

router.post('/submit', (req: Request, res: Response, next: NextFunction) => {
  try {
    SubmitBody.parse(req.body);
    res.json({ status: 'submitted' });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    next(err);
  }
});

export default router;
