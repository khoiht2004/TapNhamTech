import type { AuthContext } from "./auth.js";

declare global {
  namespace Express {
    interface Request {
      /** Có giá trị sau middleware authRequired */
      auth?: AuthContext;
    }

    interface Response {
      success<T>(status: number, data: T): void;
      error(status: number, message: string): void;
    }
  }
}

export {};
