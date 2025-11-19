const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary"); // You must configure cloudinary separately

// Setup multer with Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "products", // Folder name in Cloudinary
    format: async (req, file) => "jpg", // Always save as JPG
    public_id: (req, file) => uuidv4(), // Unique file names
  },
});

const upload = multer({ storage });

module.exports = upload;
