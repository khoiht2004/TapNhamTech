# Tạp Nham Tech

> Dự án cá nhân: sàn thương mại điện tử (e-commerce) bán đồ công nghệ.

## Tech stack

| Phần         | Công nghệ                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**  | Node.js 22, Express 5, TypeScript, Prisma 7 (MySQL), Zod, JWT, Nodemailer, Cron                                                     |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Redux Toolkit / RTK Query + Axios, shadcn/ui, Tailwind CSS v4, React Hook Form + Zod |

## Chạy local

**Yêu cầu:** Node.js 22+, MySQL 8+

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env          # điền thông tin DB, JWT secret, mail...
npm run prisma:generate
npm run prisma:migrate        # tạo bảng trong DB
npm run dev                   # chạy API + worker + cron
```

API mặc định chạy tại `http://localhost:4000/api`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env          # NEXT_PUBLIC_API_URL=http://localhost:4000/api
npm run dev
```

## Scripts chính

| Thư mục  | Lệnh                                 | Mô tả                                 |
| -------- | ------------------------------------ | ------------------------------------- |
| backend  | `npm run dev`                        | Chạy API, worker và cron (watch mode) |
| backend  | `npm run build` / `npm start`        | Build và chạy production              |
| backend  | `npm run typecheck`                  | Kiểm tra type                         |
| frontend | `npm run dev`                        | Chạy dev server                       |
| frontend | `npm run build`                      | Build production                      |
| frontend | `npm run typecheck` / `npm run lint` | Kiểm tra type và lint                 |

## Tác giả

Dự án cá nhân, phục vụ mục đích học tập.
