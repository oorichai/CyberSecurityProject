import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listSubscriptions(_req: Request, res: Response) {
  const subs = await prisma.subscription.findMany({ include: { customer: true, package: true }, orderBy: { id: "desc" } });
  res.json(subs);
}

export async function getSubscription(req: Request, res: Response) {
  const id = Number(req.params.id);
  const sub = await prisma.subscription.findUnique({ where: { id }, include: { customer: true, package: true } });
  if (!sub) return res.status(404).json({ message: "Not found" });
  res.json(sub);
}

export async function createSubscription(req: Request, res: Response) {
  const { customerId, packageId, startDate, endDate, status, notes } = req.body as { customerId: number; packageId: number; startDate?: string; endDate?: string; status?: string; notes?: string };
  if (!customerId || !packageId) return res.status(400).json({ message: "customerId and packageId are required" });
  const sub = await prisma.subscription.create({
    data: {
      customerId: Number(customerId),
      packageId: Number(packageId),
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      status: status || undefined,
      notes,
    },
    include: { customer: true, package: true },
  });
  res.status(201).json(sub);
}

export async function updateSubscription(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { customerId, packageId, startDate, endDate, status, notes } = req.body as { customerId?: number; packageId?: number; startDate?: string; endDate?: string; status?: string; notes?: string };
  const sub = await prisma.subscription.update({
    where: { id },
    data: {
      customerId: customerId !== undefined ? Number(customerId) : undefined,
      packageId: packageId !== undefined ? Number(packageId) : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      status: status || undefined,
      notes,
    },
    include: { customer: true, package: true },
  });
  res.json(sub);
}

export async function deleteSubscription(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.subscription.delete({ where: { id } });
  res.status(204).send();
}
