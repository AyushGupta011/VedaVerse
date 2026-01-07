import express from 'express';
import { getKundali, saveKundaliData } from '../controllers/KundaliController.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Get kundali for authenticated user
router.get('/my-kundali', authMiddleware, getKundali);

// Save/update kundali data (birth details)
router.post('/save-kundali', authMiddleware, saveKundaliData);

export default router;
