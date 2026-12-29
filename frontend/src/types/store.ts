import type { Store } from "./order";

export type StoreSetting = {
  name: string;
  shortName: string;
  tagline: string;
  email: string;
  salesHotline: string;
  supportHotline: string;
  complaintHotline: string;
  openingHours: string;
};

/** GET /store/info */
export type StoreInfo = StoreSetting & { stores: Store[] };

/** GET /admin/store/branches */
export type StoreBranch = Store & { provinceCode: string; wardCode: string; isActive: boolean };

export type SaveBranchBody = {
  name: string;
  street: string;
  provinceCode: string;
  wardCode: string;
};
