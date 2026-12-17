const express = require("express");
const app = express();

const path = require("path");

const dotenv = require("dotenv");
dotenv.config();

const dbConnect = require("./config/db.config");
dbConnect();

const corsMiddleware = require("./middlewares/cors.middleware");
app.use(corsMiddleware);

app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/users.routes"));
app.use("/api/categories", require("./routes/categories.routes"));
app.use("/api/subcategories", require("./routes/subcategories.routes"));
app.use("/api/products", require("./routes/products.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/orders", require("./routes/orders.routes"));
app.use("/api/testimonials", require("./routes/testimonials.routes"));
app.use("/api/pages", require("./routes/page-content.routes"));
app.use("/api/messages", require("./routes/messages.routes"));
app.use("/api/reports", require("./routes/reports.routes"));

const globalErrorHandler = require("./middlewares/errorHandler.middleware");
const AppError = require("./utilities/app-error.utility");

app.use((req, res, next) => {
  next(new AppError(`can't find ${req.originalUrl} on this server`, 404));
});
app.use(globalErrorHandler);

const port = process.env.PORT;

app.listen(port, () => {
  console.log(`server started at port ${port}`);
});
