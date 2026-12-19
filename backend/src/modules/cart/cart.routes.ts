import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./cart.controller.js";
import { addCartItemSchema, updateCartItemSchema } from "./cart.schema.js";

const router = Router();

router.use(authRequired);
router.get("/", controller.getCart);
router.post("/items", validate(addCartItemSchema), controller.addItem);
router.patch("/items/:id", validate(updateCartItemSchema), controller.updateItem);
router.delete("/items/:id", controller.removeItem);

export default router;
