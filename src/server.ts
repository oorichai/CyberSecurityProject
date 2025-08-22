import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import methodOverride from "method-override";
import path from "path";

import authRoutes from "./routes/auth";
import customerRoutes from "./routes/customers";
import packageRoutes from "./routes/packages";
import subscriptionRoutes from "./routes/subscriptions";
import viewRoutes from "./views/routes";

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(cors({ origin: true, credentials: true }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(methodOverride("_method"));
app.use("/public", express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => {
  res.redirect("/app");
});

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.use("/app", viewRoutes);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
