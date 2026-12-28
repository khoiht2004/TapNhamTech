import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextCli = require.resolve("next/dist/bin/next");

const server = spawn(
  process.execPath,
  [nextCli, "dev", "--port", "3001"],
  {
    env: { ...process.env, NEXT_DIST_DIR: ".next-3001" },
    stdio: "inherit",
  },
);

server.on("error", (error) => {
  console.error("Could not start the second Next.js dev server:", error);
  process.exitCode = 1;
});

server.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
});
