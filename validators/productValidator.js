// validators/productValidator.js
const Joi = require("joi");

const productSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().allow("").optional(),
  price: Joi.number().precision(2).positive().required(),
  stock: Joi.number().integer().min(0).required(),
  category: Joi.string().required(),
});

module.exports = { productSchema };
