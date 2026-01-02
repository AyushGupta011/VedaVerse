import express from 'express';
import { 
  createPaymentOrder, 
  verifyPayment, 
  getUserTransactions,
  getWalletBalance 
} from '../controllers/PaymentController.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create payment order
router.post('/create-order', createPaymentOrder);

// Verify payment
router.post('/verify', verifyPayment);

// Get user transactions
router.get('/transactions', getUserTransactions);

// Get wallet balance
router.get('/wallet', getWalletBalance);

export default router;
