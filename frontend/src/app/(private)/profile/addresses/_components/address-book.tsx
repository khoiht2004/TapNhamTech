"use client";

import { Loader2Icon, MapPinIcon, MapPinPlusIcon } from "lucide-react";
import { AddressForm } from "@/components/address/address-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatAddress } from "@/utils/address";
import { useAddressBook } from "../_hooks/use-address-book";

export function AddressBook() {
  const book = useAddressBook();
  const { addresses, editing, deleting } = book;

  return (
    <div className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-5 sm:p-8">
      <header className="flex flex-col gap-4 border-b border-outline-variant pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="typo-headline-sm text-on-surface">Sổ địa chỉ nhận hàng</h1>
          <p className="text-sm text-on-surface-variant">Địa chỉ mặc định được chọn sẵn khi thanh toán</p>
        </div>
        <Button className="h-11 px-5" onClick={book.startAdding} disabled={editing === "new"}>
          <MapPinPlusIcon aria-hidden />
          Thêm địa chỉ mới
        </Button>
      </header>

      {editing && (
        <AddressForm
          key={editing === "new" ? "new" : editing.id}
          address={editing === "new" ? null : editing}
          onSaved={book.closeForm}
          onCancel={book.closeForm}
        />
      )}

      {book.isLoading && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
        </div>
      )}

      {book.isError && (
        <div className="flex flex-col items-center gap-3 py-10 text-sm text-on-surface-variant">
          Không tải được sổ địa chỉ
          <Button variant="outline" onClick={book.retry}>
            Thử lại
          </Button>
        </div>
      )}

      {!book.isLoading && !book.isError && addresses.length === 0 && !editing && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <MapPinIcon className="size-10 text-on-surface-variant" aria-hidden />
          <p className="typo-title-md">Bạn chưa lưu địa chỉ nào</p>
          <p className="text-sm text-on-surface-variant">Thêm một địa chỉ để lần sau thanh toán không phải nhập lại.</p>
        </div>
      )}

      {addresses.length > 0 && (
        <ul className="flex flex-col gap-3">
          {addresses.map((address) => (
            <li
              key={address.id}
              className={cn(
                "flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between",
                address.isDefault ? "border-primary bg-surface-low ring-1 ring-primary" : "border-outline-variant",
              )}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <p className="flex flex-wrap items-center gap-2 typo-title-sm text-on-surface">
                  {address.label ?? "Địa chỉ"}
                  {address.isDefault && (
                    <span className="rounded-sm bg-secondary-container px-2 py-0.5 text-[11px] font-medium text-on-secondary-container">
                      Mặc định
                    </span>
                  )}
                </p>
                <p className="text-sm text-on-surface">
                  {address.recipientName} · <span className="tabular-nums">{address.phone}</span>
                </p>
                <p className="text-sm text-on-surface-variant">{formatAddress(address)}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1">
                {!address.isDefault && (
                  <Button
                    variant="outline"
                    className="h-10 border-primary px-3 text-primary hover:bg-primary/5 hover:text-primary"
                    disabled={book.isSettingDefault}
                    onClick={() => book.setDefault(address.id)}
                  >
                    Đặt làm mặc định
                  </Button>
                )}
                <Button variant="ghost" className="h-10 px-3" onClick={() => book.startEditing(address)}>
                  Sửa
                </Button>
                <Button
                  variant="ghost"
                  className="h-10 px-3 text-destructive hover:text-destructive"
                  onClick={() => book.askDelete(address)}
                >
                  Xóa
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && book.cancelDelete()}>
        <DialogContent className="gap-5 p-6">
          <DialogHeader>
            <DialogTitle className="typo-title-md">Xóa địa chỉ này?</DialogTitle>
            <DialogDescription>
              {deleting && `${deleting.label ?? "Địa chỉ"}: ${formatAddress(deleting)}. Đơn hàng cũ không bị ảnh hưởng.`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button variant="outline" className="h-11 flex-1" onClick={book.cancelDelete}>
              Giữ lại
            </Button>
            <Button variant="destructive" className="h-11 flex-1" disabled={book.isDeleting} onClick={book.confirmDelete}>
              {book.isDeleting && <Loader2Icon className="animate-spin" />}
              Xóa địa chỉ
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
