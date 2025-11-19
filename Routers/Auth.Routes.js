const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const userController = require("../controllers/User.Controller");

// Login route (no auth needed since we're authenticating the user)
router.post("/login", userController.login);

// Register route (no auth needed for creating a new user)
router.post("/signUp", userController.register);

// Logout route (auth is needed to ensure the user is logged in)
router.post("/logout", auth, userController.logout);

// Refresh route (auth is needed to verify user and issue new tokens)
router.get("/refresh", auth, userController.refresh);

module.exports = router;
