import { Router } from "express";
import { cardController } from "../controllers/card.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { validateCardType } from "../middlewares/validateCardType";
import { publicAccessSchema } from "../schemas/card.schema";

const router = Router();

router.use(requireAuth);

router.get("/", cardController.list);
router.get("/:id", cardController.getById);
router.post("/", validateCardType, cardController.create);
router.put("/:id", validateCardType, cardController.update);
router.delete("/:id", cardController.delete);
router.patch("/:id/public-access", validate(publicAccessSchema), cardController.updatePublicAccess);
router.get("/:id/pdf", cardController.getPdf);
router.get("/:id/qr", cardController.getQr);

export default router;
