import { Router } from "express";
import authRoutes from "./auth.routes";
import cardRoutes from "./card.routes";
import publicRoutes from "./public.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/cards", cardRoutes);
router.use("/public", publicRoutes);

export default router;
