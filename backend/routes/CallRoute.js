import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { callStartLimiter, ragLimiter } from '../middleware/rateLimiter.js';
import {
  startCallController,
  liveRagController,
  endCallController,
  getCallHistoryController,
} from '../controllers/CallController.js';

const router = express.Router();

router.post('/start', authMiddleware, callStartLimiter, startCallController);
router.post('/:callId/rag', authMiddleware, ragLimiter, liveRagController);
router.post('/:callId/end', authMiddleware, endCallController);
router.get('/history', authMiddleware, getCallHistoryController);

export default router;
