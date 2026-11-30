import express from "express"
import { registerUser,login ,getProfile} from "../controller/auth.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";
const router=express.Router()
router.post("/register",registerUser)
router.post("/login",login)
router.get("/profile",verifyToken,getProfile)
export default router