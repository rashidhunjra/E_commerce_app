const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/Category.Controller");

// Route to create a category
router.post("/category", categoryController.createCategory);

// Route to get all categories
router.get("/allCategory", categoryController.getAllCategories);

// Route to get a category by ID
router.get("/category/:categoryId", categoryController.getCategoryById);

// Route to update a category by ID
router.put("/updateCategory/:categoryId", categoryController.updateCategory);

// Route to delete a category by ID
router.delete("/deleteCategory/:categoryId", categoryController.deleteCategory);

module.exports = router;
