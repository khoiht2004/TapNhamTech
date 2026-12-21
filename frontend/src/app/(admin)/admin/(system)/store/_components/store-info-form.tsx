"use client";

import Image from "next/image";
import { ClockIcon, HeadsetIcon, MailIcon, PhoneIcon, WrenchIcon } from "lucide-react";
import { ComingSoonTag } from "@/components/admin/coming-soon-notice";
import { Panel } from "@/components/admin/panel";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import type { StoreSetting } from "@/types";
import { useStoreInfoForm } from "../_hooks/use-store-info-form";

export function StoreInfoForm({ info }: { info: StoreSetting }) {
  const { form, onSubmit, isSaving, preview } = useStoreInfoForm(info);
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Panel title="Thông tin cửa hàng" description="Hiện ở đầu trang, chân trang và email gửi khách">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-4 rounded-lg bg-surface-low p-4">
            <StoreLogo className="size-16" />
            <div className="flex min-w-44 flex-1 flex-col gap-0.5">
              <p className="flex items-center gap-2 typo-title-sm">
                Logo cửa hàng <ComingSoonTag />
              </p>
              <p className="text-xs text-on-surface-variant">Đang dùng logo có sẵn của dự án</p>
            </div>
            <Button type="button" variant="outline" className="h-11 px-4" disabled>
              Đổi logo
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Tên cửa hàng *"
              autoComplete="off"
              error={errors.name?.message}
              {...register("name")}
            />
            <FormField
              label="Tên viết tắt *"
              autoComplete="off"
              error={errors.shortName?.message}
              {...register("shortName")}
            />
            <div className="sm:col-span-2">
              <FormField label="Slogan *" autoComplete="off" error={errors.tagline?.message} {...register("tagline")} />
            </div>
            <FormField
              label="Hotline mua hàng *"
              inputMode="tel"
              autoComplete="off"
              icon={PhoneIcon}
              error={errors.salesHotline?.message}
              {...register("salesHotline")}
            />
            <FormField
              label="Hotline kỹ thuật, bảo hành *"
              inputMode="tel"
              autoComplete="off"
              icon={WrenchIcon}
              error={errors.supportHotline?.message}
              {...register("supportHotline")}
            />
            <FormField
              label="Hotline khiếu nại *"
              inputMode="tel"
              autoComplete="off"
              icon={HeadsetIcon}
              error={errors.complaintHotline?.message}
              {...register("complaintHotline")}
            />
            <FormField
              label="Email hỗ trợ *"
              type="email"
              autoComplete="off"
              icon={MailIcon}
              error={errors.email?.message}
              {...register("email")}
            />
            <div className="sm:col-span-2">
              <FormField
                label="Giờ mở cửa *"
                autoComplete="off"
                icon={ClockIcon}
                error={errors.openingHours?.message}
                {...register("openingHours")}
              />
            </div>
          </div>
          <SubmitButton isLoading={isSaving} disabled={!formState.isDirty} className="w-full px-6 sm:w-auto sm:self-end">
            Lưu thông tin
          </SubmitButton>
        </form>
      </Panel>

      <StorePreview info={preview} />
    </div>
  );
}

function StoreLogo({ className }: { className: string }) {
  return (
    <span className={className}>
      <Image
        src="/logo.png"
        alt="Logo hiện tại"
        width={64}
        height={64}
        className="size-full rounded-lg border border-outline-variant bg-surface-lowest object-contain p-1"
      />
    </span>
  );
}

/** Cập nhật ngay khi gõ, chưa lưu */
function StorePreview({ info }: { info: StoreSetting }) {
  const lines = [
    { icon: PhoneIcon, label: "Gọi mua hàng", value: info.salesHotline },
    { icon: WrenchIcon, label: "Kỹ thuật & bảo hành", value: info.supportHotline },
    { icon: HeadsetIcon, label: "Khiếu nại", value: info.complaintHotline },
    { icon: MailIcon, label: "Email", value: info.email },
    { icon: ClockIcon, label: "Mở cửa", value: info.openingHours },
  ];

  return (
    <Panel title="Xem trước" description="Khách sẽ nhìn thấy như thế này">
      <div className="flex flex-col gap-4 rounded-lg border border-outline-variant p-4">
        <div className="flex items-center gap-2.5 border-b border-outline-variant pb-4">
          <StoreLogo className="size-10 shrink-0" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate typo-title-md">{info.name}</span>
            <span className="truncate typo-label-md text-on-surface-variant">{info.tagline}</span>
          </div>
        </div>
        <dl className="flex flex-col gap-2.5">
          {lines.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-2 text-xs">
              <dt className="flex shrink-0 gap-2 text-on-surface-variant">
                <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                {label}:
              </dt>
              <dd className="min-w-0 font-semibold wrap-anywhere tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}
