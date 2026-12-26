import { Router } from "express";
import {
  getMe,
  postLogin,
  postLogout,
  postRegister,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", postRegister);
router.post("/login", postLogin);
router.post("/logout", requireAuth, postLogout);
router.get("/me", requireAuth, getMe);

export default router;
