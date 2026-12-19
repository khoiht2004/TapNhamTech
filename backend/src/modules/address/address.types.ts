import type { z } from "zod";
import type { saveAddressSchema } from "./address.schema.js";

export type SaveAddressDto = z.infer<typeof saveAddressSchema>;
