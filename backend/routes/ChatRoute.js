
import express from "express";
import authMiddleware from "../middleware/auth.js";
import { chatMessageLimiter } from "../middleware/rateLimiter.js";
import { ChatController, endChatController, getChatController, getChatHistoryController, sendMessageController, submitReviewController } from "../controllers/ChatController.js";

const router = express.Router();

router.post("/start",authMiddleware,ChatController)
router.post('/:chatId/message',authMiddleware,chatMessageLimiter,sendMessageController);

router.get('/history',authMiddleware,getChatHistoryController);
router.get('/:chatId',authMiddleware,getChatController);
router.post('/:chatId/end',authMiddleware,endChatController);
router.post('/:chatId/review',authMiddleware,submitReviewController);





export default router;