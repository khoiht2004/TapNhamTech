import { alertJobFailed } from "@src/jobs/alert-job-failed.js";
import { isJobType, jobRegistry } from "@src/jobs/registry.js";
import { queueService } from "@src/jobs/queue.service.js";
import { JobStatus, MAX_ATTEMPTS } from "@src/types/job.js";
import { sleep } from "@src/utils/sleep.js";

const POLL_INTERVAL_MS = 3000;
let running = true;

type ClaimedJob = { id: number; publicId: string; type: string; payload: string; attempts: number };

async function processJob({ id, publicId, type, payload, attempts }: ClaimedJob) {
  try {
    if (!isJobType(type)) throw new Error(`Unknown job type: ${type}`);

    console.log(`[worker] Job #${id} ${type} processing (lần ${attempts}/${MAX_ATTEMPTS})`);
    const handler = jobRegistry[type] as (p: unknown) => Promise<void>;
    await handler(JSON.parse(payload) as unknown);

    await queueService.updateStatus(id, JobStatus.COMPLETED);
    console.log(`[worker] Job #${id} ${type} completed`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[worker] Job #${id} ${type} failed (lần ${attempts})`, error);
    const info = JSON.stringify({ message, attempt: attempts, at: new Date().toISOString() });
    // Loại job không tồn tại thì thử lại cũng vô ích
    const outcome = isJobType(type)
      ? await queueService.markAttemptFailed(id, attempts, info)
      : (await queueService.updateStatus(id, JobStatus.FAILED, info), "failed" as const);
    if (outcome === "failed") {
      await alertJobFailed({ publicId, type, attempts, error: message.slice(0, 400) }).catch((e: unknown) =>
        console.error("[worker] alert failed", e),
      );
    }
  }
}

async function main() {
  console.log("[worker] started");
  while (running) {
    try {
      const job = await queueService.claimNextJob();
      if (job) {
        await processJob(job);
        continue; // còn job thì xử lý tiếp luôn, không chờ
      }
    } catch (error) {
      console.error("[worker] poll error", error);
    }
    await sleep(POLL_INTERVAL_MS);
  }
}
// Dừng êm: xử lý xong job hiện tại rồi mới thoát
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    console.log(`[worker] ${signal} received, stopping...`);
    running = false;
  });
}

void main().then(() => process.exit(0));
