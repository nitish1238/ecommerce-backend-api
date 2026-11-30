import mongoose from "mongoose";
import "dotenv/config"

const connectDB=async ()=>{
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("mongodb connected successfull")


    }catch(error){
        console.error("mongodb connection failed:", error.message)
        process.exit(1)

    }
}
export { connectDB}
