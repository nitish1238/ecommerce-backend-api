import { Cart } from "../models/cart.models.js";
import mongoose from "mongoose";
import { Product } from "../models/product.models.js";


const createCart = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        
        let cart = await Cart.findOne({ user: userId });

        if (cart) {
            return res.status(200).json({
                success: true,
                message: "Cart already exists",
                cart
            });
        }

        
        cart = await Cart.create({
            user: userId,
            items: []
        });

        return res.status(201).json({
            success: true,
            message: "Cart created successfully",
            cart
        });

    } catch (err) {
        next(err);
    }
};

const getCart = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId }).populate("items.product");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            cart
        });

    } catch (err) {
        next(err);
    }
};

const updateCart = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;

        
        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

       
        if ( !/^[0-9]+$/.test(quantity)||quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number"
            });
        }

        
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        
        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            
            existingItem.quantity = quantity;
        } else {
            
            cart.items.push({
                product: productId,
                quantity: quantity
            });
        }

        await cart.save();
        await cart.populate("items.product");

        return res.status(200).json({
            success: true,
            message: "Cart updated successfully",
            cart
        });

    } catch (err) {
        next(err);
    }
};

const clearCart = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            cart
        });

    } catch (err) {
        next(err);
    }
};

const deleteCart = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOneAndDelete({
            user: userId
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cart deleted successfully"
        });

    } catch (err) {
        next(err);
    }
};



export { createCart,getCart,updateCart,clearCart,deleteCart};