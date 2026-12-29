import type { Metadata } from "next";
import { Suspense } from "react";
import { QueuesView } from "./_components/queues-view";

export const metadata: Metadata = { title: "Hàng đợi (Queue)" };
export const instant = false;

export default function AdminQueuesPage() {
  return (
    <Suspense>
      <QueuesView />
    </Suspense>
  );
}
