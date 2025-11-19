const express = require("express");
const app = express();
const authRoutes = require("./Routers/Auth.Routes");
const productRoutes = require("./Routers/Product.Routes");
const categoryRoutes = require("./Routers/Category.Routes");
const cartRoutes = require("./Routers/Cart.Routes");
const dbConnect = require("./database/index");
const { PORT } = require("./config/index");
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorHandler");
app.use(express.json());
app.use(cookieParser()); // Parse cookies
app.use(authRoutes);
app.use(productRoutes);
app.use(categoryRoutes);
app.use(cartRoutes);
dbConnect();
app.use(errorHandler);
app.listen(PORT, () => console.log(`The backend is running on: ${PORT}`));
