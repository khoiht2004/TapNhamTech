import { useState } from "react";
import { useGetRoleCountsQuery } from "@/services/admin-system.service";
import type { Role } from "@/types";
import { ROLE_DESCRIPTION } from "../_data/permissions";

const ROLES: Role[] = ["ADMIN", "STAFF", "USER"];

export function useRoles() {
  const { data: counts } = useGetRoleCountsQuery();
  const [selected, select] = useState<Role>("ADMIN");

  return {
    roles: ROLES.map((role) => ({ role, description: ROLE_DESCRIPTION[role], count: counts?.[role] })),
    selected,
    select,
  };
}
