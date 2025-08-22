import { Router } from "express";
import { prisma } from "../lib/prisma";
import jwt from "jsonwebtoken";

const router = Router();

function getUser(req: any) {
  const token = req.cookies?.token;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "");
  } catch {
    return null;
  }
}

router.get("/", (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  res.redirect("/app/dashboard");
});

router.get("/login", (_req, res) => {
  res.render("login", { error: null });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  try {
    const resp = await fetch("http://localhost:" + (process.env.PORT || 3000) + "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!resp.ok) {
      return res.status(401).render("login", { error: "Invalid credentials" });
    }
    const data = (await resp.json()) as any;
    res.cookie("token", data.token, { httpOnly: true, sameSite: "lax" });
    res.redirect("/app/dashboard");
  } catch (e) {
    res.status(500).render("login", { error: "Login failed" });
  }
});

router.get("/register", (_req, res) => {
  res.render("register", { error: null });
});

router.post("/register", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  try {
    const base = "http://localhost:" + (process.env.PORT || 3000);
    const reg = await fetch(base + "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!reg.ok) {
      return res.status(400).render("register", { error: "Registration failed (user may already exist)" });
    }
    const login = await fetch(base + "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!login.ok) {
      return res.redirect("/app/login");
    }
    const data = (await login.json()) as any;
    res.cookie("token", data.token, { httpOnly: true, sameSite: "lax" });
    res.redirect("/app/dashboard");
  } catch (e) {
    res.status(500).render("register", { error: "Registration failed" });
  }
});

router.get("/logout", (_req, res) => {
  res.clearCookie("token");
  res.redirect("/app/login");
});

router.get("/dashboard", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const [customers, packages, subscriptions] = await Promise.all([
    prisma.customer.count(),
    prisma.package.count(),
    prisma.subscription.count(),
  ]);
  res.render("dashboard", { user, stats: { customers, packages, subscriptions } });
});

// Customers
router.get("/customers", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const customers = await prisma.customer.findMany({ orderBy: { id: "desc" } });
  res.render("customers/list", { user, customers });
});

router.get("/customers/new", (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  res.render("customers/new", { user });
});

router.post("/customers", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const { name, email, phone, address } = req.body;
  await prisma.customer.create({ data: { name, email, phone, address } });
  res.redirect("/app/customers");
});

router.get("/customers/:id/edit", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const customer = await prisma.customer.findUnique({ where: { id: Number(req.params.id) } });
  if (!customer) return res.redirect("/app/customers");
  res.render("customers/edit", { user, customer });
});

router.post("/customers/:id", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const id = Number(req.params.id);
  const { name, email, phone, address } = req.body;
  await prisma.customer.update({ where: { id }, data: { name, email, phone, address } });
  res.redirect("/app/customers");
});

router.post("/customers/:id/delete", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  await prisma.customer.delete({ where: { id: Number(req.params.id) } });
  res.redirect("/app/customers");
});

// Packages
router.get("/packages", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const packages = await prisma.package.findMany({ orderBy: { id: "desc" } });
  res.render("packages/list", { user, packages });
});

router.get("/packages/new", (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  res.render("packages/new", { user });
});

router.post("/packages", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const { name, description, priceMonthly, isActive } = req.body as any;
  await prisma.package.create({ data: { name, description, priceMonthly: Number(priceMonthly), isActive: !!isActive } });
  res.redirect("/app/packages");
});

router.get("/packages/:id/edit", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const pkg = await prisma.package.findUnique({ where: { id: Number(req.params.id) } });
  if (!pkg) return res.redirect("/app/packages");
  res.render("packages/edit", { user, pkg });
});

router.post("/packages/:id", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const id = Number(req.params.id);
  const { name, description, priceMonthly, isActive } = req.body as any;
  await prisma.package.update({ where: { id }, data: { name, description, priceMonthly: Number(priceMonthly), isActive: !!isActive } });
  res.redirect("/app/packages");
});

router.post("/packages/:id/delete", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  await prisma.package.delete({ where: { id: Number(req.params.id) } });
  res.redirect("/app/packages");
});

// Subscriptions
router.get("/subscriptions", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const [subs, customers, packages] = await Promise.all([
    prisma.subscription.findMany({ include: { customer: true, package: true }, orderBy: { id: "desc" } }),
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.package.findMany({ orderBy: { name: "asc" } }),
  ]);
  res.render("subscriptions/list", { user, subs, customers, packages });
});

router.post("/subscriptions", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  const { customerId, packageId, startDate, endDate, status, notes } = req.body as any;
  await prisma.subscription.create({ data: { customerId: Number(customerId), packageId: Number(packageId), startDate: startDate ? new Date(startDate) : undefined, endDate: endDate ? new Date(endDate) : undefined, status, notes } });
  res.redirect("/app/subscriptions");
});

router.post("/subscriptions/:id/delete", async (req, res) => {
  const user = getUser(req);
  if (!user) return res.redirect("/app/login");
  await prisma.subscription.delete({ where: { id: Number(req.params.id) } });
  res.redirect("/app/subscriptions");
});

export default router;
