
import mongoose from "mongoose";
import { Order } from "../models/order.models.js";
import { Cart } from "../models/cart.models.js";
import { Product } from "../models/product.models.js";


const createOrder = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        
        const cart = await Cart.findOne({ user: userId })
            .populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart is empty"
            });
        }

        
        for (const item of cart.items) {

            if (!item.product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            if (item.product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}`
                });
            }
        }

        
        const orderItems = cart.items.map(item => ({
            product: item.product._id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity
        }));

        
        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        
        const order = await Order.create({
            user: userId,
            items: orderItems,
            totalAmount
        });

        
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { stock: -item.quantity }
                }
            );
        }

        
        cart.items = [];
        await cart.save();

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order
        });

    } catch (err) {
        next(err);
    }
};



const getMyOrders = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const orders = await Order.find({ user: userId })
            .populate("items.product");

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (err) {
        next(err);
    }
};



const getOrderById = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: id,
            user: userId
        }).populate("items.product");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (err) {
        next(err);
    }
};



const updateOrderStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status,paymentStatus } = req.body;

        const allowedStatuses = [
            "pending",
            "processing",
            "shipped",
            "delivered"
        ];

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status. Use cancel order to cancel."
            });
        }

        const order = await Order.findByIdAndUpdate(
            id,
            { status, paymentStatus },
            { returnDocument: "after", runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order
        });

    } catch (err) {
        next(err);
    }
};



const cancelOrder = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: id,
            user: userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending orders can be cancelled"
            });
        }

       
        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { stock: item.quantity }
                }
            );
        }

        
        order.status = "cancelled";
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order cancelled and stock restored successfully",
            
        });

    } catch (err) {
        next(err);
    }
};


export {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder
};
