const mongoose = require("mongoose");
const Product = require("../models/Product.Model");
const { productSchema } = require("../validators/productValidator");

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, category } = req.body;

    // Validate input fields
    const { error } = productSchema.validate({
      name,
      description,
      price,
      stock,
      category,
    });

    if (error) return next(error);

    // Handle uploaded images from Cloudinary
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => file.path); // file.path = Cloudinary URL
    }

    const product = await Product.create({
      name,
      description,
      price,
      images,
      stock,
      category,
    });

    res.status(201).json({ message: "Product created successfully", product });
  } catch (error) {
    return next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find().populate("category", "name");
    res.status(200).json(products);
  } catch (error) {
    return next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(productId).populate(
      "category",
      "name"
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    return next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    let updates = req.body;

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      updates.images = req.files.map((file) => file.path);
    }

    const product = await Product.findByIdAndUpdate(productId, updates, {
      new: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product updated successfully", product });
  } catch (error) {
    return next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
