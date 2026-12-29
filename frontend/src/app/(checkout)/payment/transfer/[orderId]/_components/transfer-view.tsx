"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ClockIcon, CopyIcon, Loader2Icon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { routes } from "@/config/routes";
import { formatPrice } from "@/utils/format";
import { useTransfer } from "../_hooks/use-transfer";
import { SandboxPanel } from "./sandbox-panel";

export function TransferView() {
  const t = useTransfer();
  const { info } = t;

  if (t.errorMessage) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="typo-title-md">{t.errorMessage}</p>
        <Button asChild className="h-11 px-6">
          <Link href={routes.profileOrders}>Xem đơn hàng của tôi</Link>
        </Button>
      </div>
    );
  }
  if (!info || t.isPaid) {
    return (
      <Loader2Icon
        className="text-on-surface-variant m-auto size-6 animate-spin"
        aria-label="Đang tải"
      />
    );
  }

  if (t.isExpired) {
    return (
      <section className="border-outline-variant bg-surface-lowest m-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-lg border p-6 text-center sm:p-8">
        <span className="bg-warning-container text-warning flex size-14 items-center justify-center rounded-full">
          <TriangleAlertIcon className="size-7" aria-hidden />
        </span>
        <h1 className="typo-headline-md">Đơn #{info.orderCode} đã hết hạn thanh toán</h1>
        <p className="text-on-surface-variant text-sm">
          Đơn hàng đã được hủy và trả lại hàng. Nếu bạn đã chuyển khoản, shop sẽ liên hệ để xác nhận
          hoặc hoàn tiền.
        </p>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button className="h-11 sm:flex-1" disabled={t.isReordering} onClick={t.reorder}>
            {t.isReordering && <Loader2Icon className="animate-spin" />}
            Đặt lại đơn này
          </Button>
          <Button asChild variant="outline" className="h-11 sm:flex-1">
            <Link href={routes.profileOrders}>Xem đơn hàng</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="border-outline-variant bg-surface-lowest m-auto flex w-full max-w-3xl flex-col gap-6 rounded-lg border p-4 sm:p-8">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="typo-headline-md">Chuyển khoản cho đơn #{info.orderCode}</h1>
        <p
          className="text-on-surface-variant flex items-center justify-center gap-2 text-sm"
          aria-live="polite"
        >
          <ClockIcon className="size-4" aria-hidden />
          Giữ hàng trong{" "}
          <span className="text-on-surface font-semibold tabular-nums">{t.countdown}</span>
        </p>
      </header>

      {!info.bank || !info.qrPath ? (
        <p className="bg-warning-container rounded-lg p-4 text-sm">
          Cửa hàng đang cập nhật tài khoản nhận tiền. Vui lòng liên hệ shop hoặc quay lại sau ít
          phút.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)] md:items-start">
          <div className="mx-auto flex w-full max-w-64 flex-col items-center gap-2">
            <QrImage
              src={`${env.apiUrl}${info.qrPath}`}
              alt={`Mã QR chuyển ${formatPrice(info.amount)} tới ${info.bank.bankName}`}
            />
            <p className="text-on-surface-variant text-center text-xs">
              Mở app ngân hàng, chọn quét mã QR
            </p>
          </div>

          <dl className="bg-surface-low flex min-w-0 flex-col gap-3 rounded-lg p-4 text-sm">
            <Row label="Ngân hàng">
              <span className="font-semibold">{info.bank.bankName}</span>
              {info.bank.branch && (
                <span className="text-on-surface-variant block">{info.bank.branch}</span>
              )}
            </Row>
            <Row label="Chủ tài khoản">{info.bank.accountName}</Row>
            <Row
              label="Số tài khoản"
              onCopy={() => t.copy("số tài khoản", info.bank!.accountNumber)}
            >
              <span className="font-mono tabular-nums">{info.bank.accountNumber}</span>
            </Row>
            <Row label="Số tiền" onCopy={() => t.copy("số tiền", String(info.amount))}>
              <span className="typo-title-md text-primary tabular-nums">
                {formatPrice(info.amount)}
              </span>
            </Row>
            <Row label="Nội dung" onCopy={() => t.copy("nội dung", info.content)}>
              <span className="text-primary font-mono font-semibold">{info.content}</span>
            </Row>
          </dl>
        </div>
      )}

      <div className="border-outline-variant flex flex-col gap-3 rounded-lg border p-4 text-sm">
        <p className="flex items-center gap-2 font-medium" aria-live="polite">
          <Loader2Icon className="text-primary size-4 animate-spin" aria-hidden />
          Đang chờ tiền về, trang sẽ tự chuyển khi nhận được
        </p>
        <p className="text-on-surface-variant">
          Ghi <span className="text-on-surface font-semibold">đúng nội dung</span> và{" "}
          <span className="text-on-surface font-semibold">đúng số tiền</span> để đơn được xác nhận
          tự động. Chuyển sai nội dung hoặc thiếu tiền, shop sẽ kiểm tra thủ công.
        </p>
      </div>

      {t.showSandbox && <SandboxPanel orderId={t.orderId} onDone={() => void t.refetch()} />}

      <Button asChild variant="outline" className="h-11 self-center px-6">
        <Link href={routes.profileOrders}>Xem đơn hàng của tôi</Link>
      </Button>
    </section>
  );
}

function Row({
  label,
  children,
  onCopy,
}: {
  label: string;
  children: ReactNode;
  onCopy?: () => void;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-2">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="min-w-0 wrap-break-word">{children}</dd>
      {onCopy ? (
        <Button
          variant="ghost"
          className="size-11"
          onClick={onCopy}
          aria-label={`Sao chép ${label.toLowerCase()}`}
        >
          <CopyIcon aria-hidden />
        </Button>
      ) : (
        <span className="size-11" aria-hidden />
      )}
    </div>
  );
}

/** Ảnh QR qua API của shop. Lỗi mạng thì cho tải lại, khách vẫn chuyển tay được bằng thông tin bên cạnh */
function QrImage({ src, alt }: { src: string; alt: string }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const retry = () => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  };

  return (
    <div className="border-outline-variant relative aspect-square w-full overflow-hidden rounded-lg border bg-white">
      {status !== "error" && (
        // Ảnh động theo từng đơn, không qua next/image
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={attempt}
          src={attempt ? `${src}?retry=${attempt}` : src}
          alt={alt}
          onLoad={() => setStatus("ok")}
          onError={() => setStatus("error")}
          className="size-full object-contain p-2"
        />
      )}
      {status === "loading" && (
        <Loader2Icon
          className="text-on-surface-variant absolute inset-0 m-auto size-6 animate-spin"
          aria-label="Đang tải mã QR"
        />
      )}
      {status === "error" && (
        <div
          role="alert"
          className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center"
        >
          <p className="text-sm">
            Không tải được mã QR. Bạn vẫn có thể chuyển khoản theo thông tin bên cạnh.
          </p>
          <Button variant="outline" className="h-11 px-4" onClick={retry}>
            <RotateCwIcon aria-hidden />
            Tải lại mã QR
          </Button>
        </div>
      )}
    </div>
  );
}
