import express from "express"
import {
    createProduct,
    getProduct,
    getProductById,
    updateProduct,
    deleteProduct
} from "../controller/product.controller.js";
import upload from "../middleware/upload.js";
import { verifyToken  } from "../middleware/verifyToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router=express.Router()
router.post("/",verifyToken,verifyRole("admin","user"),upload.array("images",3),createProduct)
router.get("/",getProduct)
router.get("/:id",getProductById)
router.put("/:id",verifyToken,verifyRole("admin"),upload.array("images",3),updateProduct)
export default router 