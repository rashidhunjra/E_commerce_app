const Joi = require("joi");
const User = require("../models/User.Model");
const bcrypt = require("bcrypt");
const JWTService = require("../services/JWTservices");
const RefreshToken = require("../models/Token.Model");
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,25}/;

const userController = {
  // Register
  register: async (req, res, next) => {
    const UserRegisterSchema = Joi.object({
      name: Joi.string().max(30).required(),
      email: Joi.string().email().required(),
      password: Joi.string().pattern(passwordPattern).required(),
      confirmPassword: Joi.ref("password"),
    });

    const { error } = UserRegisterSchema.validate(req.body);
    if (error) {
      return next(error);
    }

    const { name, email, password } = req.body;

    try {
      const emailInUse = await User.exists({ email });
      if (emailInUse) {
        return next({
          status: 409,
          message: "Email already registered, use another email",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const userToRegister = new User({
        name,
        email,
        password: hashedPassword,
      });

      const user = await userToRegister.save();

      const accessToken = JWTService.signAccessToken({ _id: user._id }, "30m");
      const refreshToken = JWTService.signRefreshToken(
        { _id: user._id },
        "60m"
      );

      await JWTService.storeRefreshToken(refreshToken, user._id);

      res.cookie("accessToken", accessToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });

      res.cookie("refreshToken", refreshToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });

      return res.status(201).json({ user, auth: true });
    } catch (err) {
      return next(err);
    }
  },

  // Login
  login: async (req, res, next) => {
    const UserLoginSchema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().pattern(passwordPattern).required(),
    });

    const { error } = UserLoginSchema.validate(req.body);
    if (error) {
      return next(error);
    }

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user) {
        return next({
          status: 401,
          message: "Invalid email",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return next({
          status: 401,
          message: "Invalid password",
        });
      }

      const accessToken = JWTService.signAccessToken({ _id: user._id }, "30m");
      const refreshToken = JWTService.signRefreshToken(
        { _id: user._id },
        "60m"
      );

      await RefreshToken.updateOne(
        { _id: user._id },
        { token: refreshToken },
        { upsert: true }
      );

      res.cookie("accessToken", accessToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });

      res.cookie("refreshToken", refreshToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });

      return res.status(200).json({ user, auth: true });
    } catch (err) {
      return next(err);
    }
  },

  // Logout
  logout: async (req, res, next) => {
    const { refreshToken } = req.cookies;

    try {
      await RefreshToken.deleteOne({ token: refreshToken });
    } catch (error) {
      return next(error);
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({ user: null, auth: false });
  },

  // Refresh Token
  refresh: async (req, res, next) => {
    const originalRefreshToken = req.cookies.refreshToken;

    let id;
    try {
      const decoded = JWTService.verifyRefreshToken(originalRefreshToken);
      id = decoded._id;
    } catch (error) {
      return next({
        status: 401,
        message: "Unauthorized",
      });
    }

    try {
      const tokenDoc = await RefreshToken.findOne({
        _id: id,
        token: originalRefreshToken,
      });

      if (!tokenDoc) {
        return next({
          status: 401,
          message: "Unauthorized",
        });
      }
    } catch (error) {
      return next(error);
    }

    try {
      const accessToken = JWTService.signAccessToken({ _id: id }, "30m");
      const refreshToken = JWTService.signRefreshToken({ _id: id }, "60m");

      await RefreshToken.updateOne({ _id: id }, { token: refreshToken });

      res.cookie("accessToken", accessToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });
      res.cookie("refreshToken", refreshToken, {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
      });

      const user = await User.findById(id);
      return res.status(200).json({ user, auth: true });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = userController;
