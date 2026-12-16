import { useCountdown } from "@/hooks/use-countdown";

/** Khung giờ vàng kết thúc lúc 23:59:59 mỗi ngày */
const endOfToday = (now: number) => {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return end.getTime();
};

export function useFlashSaleCountdown() {
  return useCountdown(endOfToday);
}
