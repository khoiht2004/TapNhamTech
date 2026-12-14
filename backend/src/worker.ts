import { isJobType, jobRegistry } from "@src/jobs/registry.js";
import { queueService } from "@src/jobs/queue.service.js";
import { JobStatus, type JobType } from "@src/types/job.js";
import { sleep } from "@src/utils/sleep.js";

const POLL_INTERVAL_MS = 3000;
let running = true;

async function processJob(id: number, type: string, rawPayload: string) {
  try {
    if (!isJobType(type)) throw new Error(`Unknown job type: ${type}`);

    console.log(`[worker] Job #${id} ${type} processing`);
    const handler = jobRegistry[type] as (p: unknown) => Promise<void>;
    await handler(JSON.parse(rawPayload) as unknown);

    await queueService.updateStatus(id, JobStatus.COMPLETED);
    console.log(`[worker] Job #${id} ${type} completed`);
  } catch (error) {
    console.error(`[worker] Job #${id} ${type} failed`, error);
    const info = JSON.stringify({ message: String(error) });
    await queueService.updateStatus(id, JobStatus.FAILED, info);
  }
}

async function main() {
  console.log("[worker] started");
  while (running) {
    try {
      const job = await queueService.claimNextJob();
      if (job) {
        await processJob(job.id, job.type as JobType, job.payload);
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
