import express from "express"
import { createOrder, getMyOrders,getOrderById,cancelOrder,updateOrderStatus} from "../controller/order.controller.js"

import { verifyToken } from "../middleware/verifyToken.js"
import {verifyRole} from "../middleware/verifyRole.js"

const router = express.Router()

router.post("/", verifyToken, createOrder)

router.get("/", verifyToken, getMyOrders)
router.get("/:id", verifyToken, getOrderById)

router.put("/:id/status", verifyToken,verifyRole("admin"), updateOrderStatus);
router.delete("/:id", verifyToken, cancelOrder);
export default router;