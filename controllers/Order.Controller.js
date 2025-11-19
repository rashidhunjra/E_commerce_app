const Order = require("../models/Order.Model");
const Product = require("../models/Product.Model");
const { createPaypalPayment } = require("../services/paypalService");
const {
  capturePaypalPayment: capturePaymentService,
} = require("../services/paypalService");

const calculateTotal = (items, shippingFee, tax) => {
  let subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalAmount = subtotal + shippingFee + tax;
  return { subtotal, totalAmount };
};

const createOrder = async (req, res) => {
  const { items, address, paymentMethod } = req.body;
  const userId = req.user._id;

  let cartItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      return res
        .status(404)
        .json({ message: `Product not found: ${item.product}` });
    }
    if (product.stock < item.quantity) {
      return res
        .status(400)
        .json({ message: `Not enough stock for: ${product.name}` });
    }

    cartItems.push({
      product: product._id,
      quantity: item.quantity,
      price: product.price,
      subtotal: product.price * item.quantity,
    });
  }

  const shippingFee = 10;
  const tax = 0.1 * cartItems.reduce((acc, item) => acc + item.subtotal, 0);
  const { totalAmount } = calculateTotal(cartItems, shippingFee, tax);

  const order = new Order({
    user: userId,
    items: cartItems,
    address,
    paymentMethod,
    totalAmount,
    shippingFee,
    tax,
    orderStatus: "Pending",
    statusHistory: [
      {
        status: "Pending",
        updatedBy: "System",
        date: Date.now(),
      },
    ],
  });

  for (const item of cartItems) {
    const product = await Product.findById(item.product);
    product.stock -= item.quantity;
    await product.save();
  }

  if (paymentMethod === "PayPal") {
    try {
      const paymentId = await createPaypalPayment(totalAmount);
      return res
        .status(201)
        .json({ message: "Order placed", orderId: order._id, paymentId });
    } catch (err) {
      return res.status(500).json({
        message: "PayPal payment creation failed",
        error: err.message,
      });
    }
  }
  await order.save();

  res.status(201).json({ message: "Order placed", orderId: order._id });
};

const cancelOrder = async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user._id;

  try {
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Check ownership
    if (order.user.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized to cancel this order" });
    }

    // Only allow cancellation if it's still pending or processing
    if (!["Pending", "Processing"].includes(order.orderStatus)) {
      return res
        .status(400)
        .json({ message: "Order cannot be cancelled at this stage" });
    }

    // Revert stock
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    // Update order status
    order.orderStatus = "Cancelled";
    order.statusHistory.push({
      status: "Cancelled",
      updatedBy: "User",
      date: Date.now(),
    });

    await order.save();

    res.status(200).json({ message: "Order cancelled successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error cancelling order", error: error.message });
  }
};

const capturePaypalPayment = async (req, res) => {
  const { orderId, paymentId } = req.body;

  try {
    const result = await capturePaymentService(paymentId);

    if (result.status === "COMPLETED") {
      const order = await Order.findById(orderId);
      if (!order) return res.status(404).json({ message: "Order not found" });

      order.orderStatus = "Paid";
      order.statusHistory.push({
        status: "Paid",
        updatedBy: "PayPal",
        date: new Date(),
      });

      await order.save();
      return res.status(200).json({ message: "Payment successful", order });
    } else {
      return res.status(400).json({ message: "Payment not completed" });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Payment capture failed", error: error.message });
  }
};

module.exports = {
  createOrder,
  cancelOrder,
  capturePaypalPayment,
};
