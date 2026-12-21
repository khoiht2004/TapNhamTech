import { useRef } from "react";

/**
 * Hộp thoại mở bằng state (không có DialogTrigger) thì Radix không biết trả focus về đâu khi đóng,
 * người dùng bàn phím bị đưa về đầu trang. Spread kết quả vào DialogContent / SheetContent.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      const active = document.activeElement;
      // Mở từ menu thả xuống: mục vừa bấm sắp biến mất nên nhớ nút mở menu
      const menuTriggerId = active?.closest("[role=menu]")?.getAttribute("aria-labelledby");
      const target = menuTriggerId ? document.getElementById(menuTriggerId) : active;
      opener.current = target instanceof HTMLElement ? target : null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      opener.current?.focus();
    },
  };
}
