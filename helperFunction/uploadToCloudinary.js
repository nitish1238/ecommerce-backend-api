import cloudinary from "../config/cloudinary.js";
const uploadToCloudinary=(buffer)=>{
    return new  Promise((resolve,reject)=>{
        const stream=cloudinary.uploader.upload_stream(
            {folder:"products"},
            (error,result)=>{
                if(error){
                    console.log("Cloudinary error:", error);
                    reject(error)
                }
                else{
                    resolve(result)
                }

            }
        )
        stream.end(buffer)
    })
}
export default uploadToCloudinary 