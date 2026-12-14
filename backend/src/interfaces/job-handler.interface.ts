import type { JobPayloadMap, JobType } from "@src/types/job.js";

export type JobHandler<K extends JobType> = (
  payload: JobPayloadMap[K],
) => Promise<void>;

/** Mỗi JobType bắt buộc phải có đúng 1 handler */
export type JobRegistry = {
  [K in JobType]: JobHandler<K>;
};
