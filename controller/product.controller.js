import { Product } from "../models/product.models.js";
import { User } from "../models/user.models.js";
import  uploadToCloudinary  from "../helperFunction/uploadToCloudinary.js";

const createProduct = async (req, res,next) => {
  try {
    const { name, price, stock, description } = req.body
    const images = req.files || [];

    // 1. Check required fields
    if (!name || !price || stock === undefined || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    
    if ( !/^[a-zA-Z ]+$/.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Name must contain only letters and spaces"
      });
    }


    if (!/^[0-9]+$/.test(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid number greater than 0"
      });
    }

 

    if (!/^[0-9]+$/.test(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number"
      });
    }

    
    if (!/^[\s\S]+$/.test(description.trim())) {
      return res.status(400).json({
        success: false,
        message: "Description cannot be empty"
      });
    }
    if (images.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one image is required"
        });
    }

    

    const uploadedImages = await Promise.all(
        images.map(async (file) => {
            const result = await uploadToCloudinary(file.buffer);

            return {
                url: result.secure_url,
                public_id: result.public_id
            };
        })
    );

    const product = await Product.create({
        name,
        price ,
        stock,
        description,
        image: uploadedImages
    });


    // 12. Send response
    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });

  } catch (err) {
    next(err)
  }
};


const getProduct=async(req,res,next)=>{
    try{
        const product=await Product.find()
        res.json({
            success:true,
            message :"product fetch successfully",
            product
        })

    }catch(err){
        next(err)
    }

}
const getProductById=async(req,res,next)=>{
    try{
        const id=req.params.id
        const product=await Product.findById(id)
        if (!product){ 
            return res.status(404).json({
                success:false,
                message:"product not found "
            })
        }
        res.json({
            success:true,
            message:"product fetch successfully",
            product
        })
    }catch(err){
        next(err)

    }
}
const updateProduct=async(req,res,next)=>{
    try{
        const id=req.params.id
        const product=await Product.findById(id)
        if(!product){
            return res.status(404).json({
                success:false,
                message:"product not found"

            })
        }
        const {name,price,stock,description}=req.body
        if(name!==undefined) product.name=name
        if(price!==undefined) product.price=price
        if(stock!==undefined) product.stock=stock
        if(description!==undefined) product.description=description

        const images=req.files ||[]
        if(images.length>0){
            const uploadedImages=await Promise.all(
                images.map(async(file)=>{
                    const result=await uploadToCloudinary(file.buffer)
                    return {
                        url: result.secure_url,
                        public_id: result.public_id
                    };
                })

            )
            product.image = uploadedImages;
        }
        await product.save();

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });



    }catch(err){
        next(err)
    }
}

const deleteProduct=async(req,res,next)=>{
    try{
        const id= req.params.id
        const product=await Product.findById(id)
        if(!product){
            return res.status(404).json({
                success:false,
                message:"product not found"

            })
        }
        await Promise.all(
            product.image.map(async (file) => {
                return cloudinary.uploader.destroy(file.public_id);
            })
        );
        await Product.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    }catch(err){
        next(err)
    }
}

export {createProduct,getProduct,getProductById,updateProduct,deleteProduct}

