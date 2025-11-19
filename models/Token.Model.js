const mongoose = require("mongoose");

const { Schema } = mongoose;

const refreshTokenSchema = new Schema({
  token: {
    type: String,
    required: true,
  },
  CustomerId: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: "Customers",
  },
});

module.exports = mongoose.model("refreshToken", refreshTokenSchema, "Tokens");
