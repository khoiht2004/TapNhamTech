import { CheckCircle2Icon, MinusCircleIcon } from "lucide-react";
import { DataTable, type Column } from "@/components/admin/data-table";
import { ROLE_LABEL } from "@/config/admin-status";
import type { Role } from "@/types";
import { ACTIONS, PERMISSIONS } from "../_data/permissions";

type Row = (typeof PERMISSIONS)[number] & { id: string };

const ROWS: Row[] = PERMISSIONS.map((module) => ({ ...module, id: module.name }));

export function PermissionMatrix({ role }: { role: Role }) {
  const columns: Column<Row>[] = [
    { header: "Phân hệ", cell: (row) => <span className="typo-title-sm">{row.name}</span> },
    ...ACTIONS.map((action) => ({
      header: action,
      className: "text-center",
      cell: (row: Row) => {
        if (!row.supported.includes(action)) return <span className="sr-only">Không áp dụng</span>;
        const isAllowed = row.roles[role]?.includes(action);
        const Icon = isAllowed ? CheckCircle2Icon : MinusCircleIcon;
        return (
          <span className={isAllowed ? "text-primary" : "text-outline"}>
            <Icon className="mx-auto size-5" aria-hidden />
            <span className="sr-only">{isAllowed ? "Được phép" : "Không được phép"}</span>
          </span>
        );
      },
    })),
  ];

  return <DataTable caption={`Quyền của ${ROLE_LABEL[role]}`} columns={columns} rows={ROWS} emptyText="" />;
}
