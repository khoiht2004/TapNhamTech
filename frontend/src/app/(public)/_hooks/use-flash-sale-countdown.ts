import { useEffect, useEffectEvent } from "react";
import { useCountdown } from "@/hooks/use-countdown";

/** Đếm tới lúc đợt sale kết thúc, hết giờ thì tải lại trang chủ để về giá thường */
export function useFlashSaleCountdown(endsAt: string, onEnd: () => void) {
  const countdown = useCountdown(() => Date.parse(endsAt));
  const handleEnd = useEffectEvent(onEnd);

  useEffect(() => {
    if (countdown.isEnded) handleEnd();
  }, [countdown.isEnded]);

  return countdown;
}
