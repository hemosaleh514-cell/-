import { Response, NextFunction } from "express";
import { AuthRequest, CardType } from "../types";
import { cardService } from "../services/card.service";
import { generateCardPdf } from "../services/pdf.service";
import { generateQRDataUrl } from "../qr/generate";
import { sendSuccess } from "../utils/response";

export const cardController = {
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit, search, publicAccess, type } = req.query as any;
      const result = await cardService.list({
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined,
        search,
        publicAccess,
        type: type as CardType | undefined,
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const card = await cardService.getById(req.params.id);
      return sendSuccess(res, card);
    } catch (err) {
      next(err);
    }
  },

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const card = await cardService.create(req.body);
      return sendSuccess(res, card, 201);
    } catch (err) {
      next(err);
    }
  },

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const card = await cardService.update(req.params.id, req.body);
      return sendSuccess(res, card);
    } catch (err) {
      next(err);
    }
  },

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await cardService.delete(req.params.id);
      return sendSuccess(res, { message: "تم حذف البطاقة بنجاح" });
    } catch (err) {
      next(err);
    }
  },

  async updatePublicAccess(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { publicAccess } = req.body;
      const card = await cardService.updatePublicAccess(req.params.id, publicAccess);
      return sendSuccess(res, card);
    } catch (err) {
      next(err);
    }
  },

  async getPdf(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const card = await cardService.getCardForPdf(req.params.id);
      const pdf = await generateCardPdf(card);

      const cardNum = card.cardNumber || card.driverCardNumber || "card";
      const cardTypeLabel = card.type === CardType.DRIVER ? "driver" : "operation";
      const employeeName = (card.type === CardType.DRIVER ? card.driverName : card.organizationName) || "";
      const safeName = String(employeeName).replace(/[\\/:*?"<>|]+/g, "-").trim();
      const filename = `${safeName ? safeName + "-" : ""}${cardTypeLabel}-card-${cardNum}.pdf`;
      const encodedFilename = encodeURIComponent(filename);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${encodedFilename}"; filename*=UTF-8''${encodedFilename}`);
      res.setHeader("Content-Length", pdf.length);
      return res.send(pdf);
    } catch (err) {
      next(err);
    }
  },

  async getQr(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const card = await cardService.getById(req.params.id);
      const qrDataUrl = await generateQRDataUrl(card.publicId);
      return sendSuccess(res, { qrDataUrl, publicUrl: `${req.protocol}://${req.get("host")}/card/${card.publicId}` });
    } catch (err) {
      next(err);
    }
  },
};
