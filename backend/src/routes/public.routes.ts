import { Router } from "express";
import { publicController } from "../controllers/public.controller";

const router = Router();

router.get("/cards/:publicId", publicController.getCard);

export default router;
