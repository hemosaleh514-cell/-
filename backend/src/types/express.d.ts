import { AuthPayload } from "./index";

declare global {
  namespace Express {
    interface Request {
      admin?: AuthPayload;
    }
  }
}
