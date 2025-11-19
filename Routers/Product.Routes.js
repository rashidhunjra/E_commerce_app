const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadImages");
const productController = require("../controllers/Product.Controller");

router.post(
  "/products",
  upload.array("images", 5),
  productController.createProduct
);
router.put(
  "/products/:productId",
  upload.array("images", 5),
  productController.updateProduct
);
router.get("/products", productController.getAllProducts);
router.get("/products/:productId", productController.getProductById);
router.delete("/products/:productId", productController.deleteProduct);

module.exports = router;
