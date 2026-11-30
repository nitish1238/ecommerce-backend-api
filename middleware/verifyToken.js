import jwt from "jsonwebtoken"
import "dotenv/config"
const verifyToken=async(req,res,next)=>{
    try{
        const token=req.headers.authorization?.split(" ")[1]
        if(!token){
            return res.status(400).json({
                success:"false",
                message:"token require"
            })
        }
        const decode=jwt.verify(token,process.env.JWT_SECRET)
        req.user=decode
        next()

    }catch(err){
        next(err)

    }
}
export {verifyToken}