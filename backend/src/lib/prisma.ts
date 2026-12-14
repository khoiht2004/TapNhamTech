import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "@src/config/env.js";
import { PrismaClient } from "@generated/prisma/client.js";

const adapter = new PrismaMariaDb({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
});

export const prisma = new PrismaClient({ adapter });
