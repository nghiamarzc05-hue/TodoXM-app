import express from "express";
import { getMe, login, register } from "../controllers/authControllers.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

export default router;
