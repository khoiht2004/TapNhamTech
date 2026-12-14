// Copy các file không phải .ts (template mail) sang dist sau khi build.
// Dùng fs.promises.cp thay vì cpSync: cpSync của Node 22 crash im lặng (exit 127)
// trên Windows khi đường dẫn có ký tự Unicode (vd: "Dự_án").
import { cp } from "node:fs/promises";

await cp("src/templates", "dist/src/templates", { recursive: true });
console.log("Copied src/templates -> dist/src/templates");
