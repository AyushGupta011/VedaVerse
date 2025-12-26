import express from "express";
import { getAllAstrologers, getAstrologerById, updateAstrologerStatus } from "../controllers/AstrologerController.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();



router.get("/",getAllAstrologers);
router.get("/:id",getAstrologerById);
router.patch("/:id/status",authMiddleware,updateAstrologerStatus);

export default router;  