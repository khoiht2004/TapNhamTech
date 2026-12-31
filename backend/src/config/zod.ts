import { z } from "zod";

// Message mặc định tiếng Việt cho mọi schema chưa tự đặt message (enum query, page/limit...)
z.config(z.locales.vi());
