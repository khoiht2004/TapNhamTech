import { BuildingIcon, QrCodeIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { ComingSoonNotice, ComingSoonTag } from "@/components/admin/coming-soon-notice";
import { Panel } from "@/components/admin/panel";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { APP_SHORT_NAME } from "@/constants";

/** Các ô cần có khi nối thanh toán chuyển khoản sau này */
const FIELDS = [
  { name: "bank", label: "Ngân hàng thụ hưởng", placeholder: "VD: Techcombank" },
  { name: "accountNumber", label: "Số tài khoản", placeholder: "Chưa thiết lập" },
  { name: "accountName", label: "Tên chủ tài khoản", placeholder: "Chưa thiết lập" },
  { name: "branch", label: "Chi nhánh", placeholder: "Chưa thiết lập" },
  { name: "prefix", label: "Tiền tố nội dung chuyển khoản", placeholder: `VD: ${APP_SHORT_NAME}` },
  { name: "webhook", label: "Đối soát tự động", placeholder: "Chưa kết nối" },
];

export function BankView() {
  return (
    <AdminPage title="Ngân hàng chuyển khoản">
      <ComingSoonNotice title="Thanh toán chuyển khoản đang được phát triển">
        Trang này là bản xem trước, chưa nhập hay lưu được. Hiện khách chỉ thanh toán tiền mặt khi nhận hàng (COD).
      </ComingSoonNotice>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Panel
          title="Tài khoản nhận chuyển khoản"
          description="Sẽ hiện cho khách ở bước thanh toán"
          actions={<ComingSoonTag />}
        >
          {/* disabled trên fieldset khóa toàn bộ ô bên trong */}
          <fieldset disabled className="flex flex-col gap-5">
            <legend className="sr-only">Tài khoản ngân hàng (chưa hoạt động)</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <FormField key={field.name} {...field} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="isDefault" disabled />
              <label htmlFor="isDefault" className="text-on-surface-variant text-sm">
                Hiển thị tài khoản này mặc định khi thanh toán
              </label>
            </div>
            <SubmitButton type="button" className="w-full px-6 sm:w-auto sm:self-end">
              Lưu thông tin ngân hàng
            </SubmitButton>
          </fieldset>
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Xem trước trên trang thanh toán" actions={<ComingSoonTag />}>
            <div className="border-outline flex flex-col items-center gap-4 rounded-lg border border-dashed p-6 text-center">
              <span className="bg-surface-low flex size-36 items-center justify-center rounded-lg">
                <QrCodeIcon className="text-on-surface-variant size-16" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <p className="typo-title-sm flex items-center justify-center gap-2">
                  <BuildingIcon className="text-primary size-4" aria-hidden />
                  Chưa có tài khoản ngân hàng
                </p>
                <p className="text-on-surface-variant text-xs">
                  Mã QR, số tài khoản và nội dung chuyển khoản sẽ hiện ở đây
                </p>
              </div>
            </div>
          </Panel>

          <Panel title="Tài khoản dự phòng" actions={<ComingSoonTag />}>
            <p className="text-on-surface-variant text-sm">
              Chưa có tài khoản nào. Tài khoản dự phòng sẽ thay thế khi tài khoản chính gặp sự cố.
            </p>
          </Panel>
        </div>
      </div>
    </AdminPage>
  );
}
