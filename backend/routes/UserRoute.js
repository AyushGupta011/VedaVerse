import express from "express";
import { registerUser,loginUser,googleLogin,refreshToken, updateUserProfile, resetPassword, sendResetCode, verifyResetCode, changePassword, toggleTwoFactor, twoFactorSetup, verifyTwoFactor, disableTwoFactor } from "../controllers/UserController.js";
import authMiddleware from "../middleware/auth.js";
import { loginLimiter, resetLimiter } from "../middleware/rateLimiter.js";
import {upload }from "../middleware/upload.js";
import multer from 'multer';

const router = express.Router();

// Register route
router.post("/signup", registerUser);

// Login route
router.post("/login",loginLimiter, loginUser);

// Google Login route
router.post("/google-login", googleLogin);

// Refresh Token route
router.post("/refresh-token", refreshToken);

router.put("/profile",authMiddleware, upload.single("profileImage"), updateUserProfile);

// Change password for authenticated user
router.put("/change-password", authMiddleware, changePassword);

// 2FA endpoints
router.get('/2fa/setup', authMiddleware, twoFactorSetup);
router.post('/2fa/verify', authMiddleware, verifyTwoFactor);
router.post('/2fa/disable', authMiddleware, disableTwoFactor);
// Public test endpoint (debug only)
// router.get('/2fa/test', twoFactorTest);

router.post("/reset-code",sendResetCode);
router.post("/verify-code",verifyResetCode);
router.post("/reset-password", resetPassword);
   


export default router;  