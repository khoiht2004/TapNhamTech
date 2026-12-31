import "@src/config/zod.js";
import cors from "cors";
import express from "express";
import { corsOptions } from "@src/config/cors.js";
import {
  apiRateLimiter,
  errorHandler,
  notFoundHandler,
  requestContext,
  responseFormat,
} from "@src/middlewares/index.js";
import routes from "@src/modules/index.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1); // để rate-limit đọc đúng IP khi chạy sau nginx/proxy

  // Phải đứng ĐẦU TIÊN: mọi middleware phía sau (kể cả express.json khi body lỗi)
  // đều có thể rơi vào errorHandler, mà errorHandler cần res.error
  app.use(responseFormat);

  app.use(cors(corsOptions));
  app.use(express.json());
  app.use(requestContext);
  app.use(apiRateLimiter);

  app.use("/api", routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
