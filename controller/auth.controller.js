import { User } from "../models/user.models.js";

import bcrypt from "bcrypt"
import"dotenv/config"
import jwt from "jsonwebtoken"
//create user
const registerUser=async(req,res,next)=>{
    try{
        const {name,email,password}=req.body
        if(!name || !email || !password){
            return res.status(400).json({
                success:false,
                message:"All field require "

            })
        }
        if(!/^[A-Za-z]{3,}$/.test(name)){
            return  res.status(400).json({
                success:false,
                message:"invalid name"

            })

        }
        if(!/^[A-Za-z0-9]+@[a-zA-Z]+\.[a-z]{2,}$/.test(email)){
            return  res.status(400).json({
                success:false,
                message:"invalid email"
            })

        }
        if(!/^[a-zA-Z0-9@+-.=!]+$/.test(password)){
            return res.status(400).json({
                success:false,
                message:"invalid password"
            })
        }
        const existingEmail=await User.findOne({email})
        if(existingEmail){
            return res.status(409).json({
                success:false,
                message:"email already exist please try another"
            })
        }
        const hashPassword=await bcrypt.hash(password,10)
        const user=await User.create({
            name,
            email,
            password:hashPassword
        })
        res.status(201).json({
            success:true,
            message:"user created  successfull"
        })
    }catch(err){
        next(err)
    }

}
const login=async(req,res,next)=>{
    try{
        const {email,password}=req.body
        if(!email || !password){
            return res.status(400).json({
                success:false,
                message:"please enter email and password "

            })
        }
        if(!/^[A-Za-z0-9]+@[a-zA-Z]+\.[a-z]{2,}$/.test(email)){
            return  res.status(400).json({
                success:false,
                message:"invalid email"
            })

        }
        const user=await User.findOne({email}).select("+password")
        if(!user){
            return res.status(404).json({
                success:false,
                message:"invalid email or password"

            })
        }
        const isCorrect=await bcrypt.compare(password,user.password)
        if(!isCorrect){
            return res.status(401).json({
                success:false,
                message:"invalid email and password"

            })
        }
        const accessToken = jwt.sign({userId: user._id,role: user.role},process.env.JWT_SECRET,{expiresIn: "1d"});
        res.status(200).json({
            success:true,
            message:"login successfull",
            accessToken
        })
    }catch(err){
        next(err)
    }
    


}
const getProfile=async(req,res,next)=>{
    try{
        const user=await User.findById(req.user.userId).select("-password")
        res.status(200).json({
            success:true,
            messsage:"user fetch successfull",
            user

        })

    }catch(error){
        next(err)

    }
    

}

export {registerUser,login,getProfile,}