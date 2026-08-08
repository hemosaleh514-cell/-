import { Request, Response, NextFunction } from "express";
import { cardService } from "../services/card.service";
import { sendSuccess } from "../utils/response";

export const publicController = {
  async getCard(req: Request, res: Response, next: NextFunction) {
    try {
      const card = await cardService.getPublicCard(req.params.publicId);
      return sendSuccess(res, card);
    } catch (err) {
      next(err);
    }
  },
};
