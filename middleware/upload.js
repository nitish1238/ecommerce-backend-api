import multer from "multer"
const storage=multer.memoryStorage()
const filefilter=(req,file,cb)=>{
    if(file.mimetype.startsWith("image/") ) {
        cb(null,true)
    }
    else{
        cb(new Error("file type not allowed"))
    }

}
const upload=multer({storage,fileFilter:filefilter,limits:{fileSize:  5*1024*1024,files:3}})
export default upload
