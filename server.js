import express from "express"
import  userRouter  from "./router/auth.router.js"
import {connectDB} from "./config/db.js"
import productRouter from "./router/product.router.js"
import cartRouter from "./router/cart.router.js"
import { errorHandler } from "./middleware/errorMiddleware.js"
import orderRouter from "./router/order.router.js"
import "dotenv/config";

const app=express()
app.use(express.json())
app.use("/api/auth",userRouter)
app.use("/api/product",productRouter)
app.use("/api/cart",cartRouter)
app.use("/api/order",orderRouter)
connectDB()
app.use(errorHandler);
app.listen(process.env.PORT || 7000, "0.0.0.0", ()=>{
    console.log("server is running on http//localhost:7000")
})


