import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listPackages(_req: Request, res: Response) {
  const pkgs = await prisma.package.findMany({ orderBy: { id: "desc" } });
  res.json(pkgs);
}

export async function getPackage(req: Request, res: Response) {
  const id = Number(req.params.id);
  const pkg = await prisma.package.findUnique({ where: { id }, include: { subscriptions: true } });
  if (!pkg) return res.status(404).json({ message: "Not found" });
  res.json(pkg);
}

export async function createPackage(req: Request, res: Response) {
  const { name, description, priceMonthly, isActive } = req.body as { name: string; description?: string; priceMonthly: number; isActive?: boolean };
  if (!name || priceMonthly === undefined) return res.status(400).json({ message: "name and priceMonthly are required" });
  const pkg = await prisma.package.create({ data: { name, description, priceMonthly: Number(priceMonthly), isActive: isActive ?? true } });
  res.status(201).json(pkg);
}

export async function updatePackage(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { name, description, priceMonthly, isActive } = req.body as { name?: string; description?: string; priceMonthly?: number; isActive?: boolean };
  const pkg = await prisma.package.update({ where: { id }, data: { name, description, priceMonthly: priceMonthly !== undefined ? Number(priceMonthly) : undefined, isActive } });
  res.json(pkg);
}

export async function deletePackage(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.package.delete({ where: { id } });
  res.status(204).send();
}
