import { AsyncLocalStorage } from "node:async_hooks";
import type { NextFunction, Request, Response } from "express";

type RequestContext = { ip: string | null; userAgent: string | null; userId: number | null };

const storage = new AsyncLocalStorage<RequestContext>();

/** Giữ IP + user-agent của request hiện tại để audit log đọc mà service không phải nhận req */
export function requestContext(req: Request, _res: Response, next: NextFunction) {
  storage.run(
    { ip: req.ip ?? null, userAgent: req.get("user-agent")?.slice(0, 255) ?? null, userId: null },
    next,
  );
}

export const getRequestContext = (): RequestContext =>
  storage.getStore() ?? { ip: null, userAgent: null, userId: null };

/** authRequired gọi sau khi xác thực: audit lấy được người thao tác mà service không cần nhận actorId */
export function setRequestUser(userId: number) {
  const ctx = storage.getStore();
  if (ctx) ctx.userId = userId;
}
