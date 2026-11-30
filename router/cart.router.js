import express from "express"
import { createCart,getCart,clearCart,updateCart,deleteCart } from "../controller/cart.controller.js";
import { verifyRole } from "../middleware/verifyRole.js";
import { verifyToken } from "../middleware/verifyToken.js";
const router=express.Router()
router.post("/", verifyToken, createCart)
router.get("/",verifyToken,getCart)
router.put("/",verifyToken,updateCart)
router.delete("/",verifyToken,deleteCart)
router.delete("/clear",verifyToken,clearCart)

export default router

