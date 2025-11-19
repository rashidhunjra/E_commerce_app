const JWTService = require("../services/JWTservices");
const User = require("../models/User.Model");

const auth = async (req, res, next) => {
  try {
    const { accessToken, refreshToken } = req.cookies;

    if (!accessToken || !refreshToken) {
      const error = {
        status: 401,
        message: "Unauthorized - Missing tokens",
      };
      return next(error);
    }

    let _id;
    try {
      _id = JWTService.verifyAccessToken(accessToken)._id;
    } catch (error) {
      return next(error);
    }

    let user;
    try {
      user = await User.findOne({ _id: _id });
      if (!user) {
        return next({ status: 404, message: "User not found" });
      }
    } catch (error) {
      return next(error);
    }

    req.user = user;
    next();
  } catch (error) {
    return next(error);
  }
};

module.exports = auth;
