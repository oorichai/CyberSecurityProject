import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function listCustomers(_req: Request, res: Response) {
  const customers = await prisma.customer.findMany({ orderBy: { id: "desc" } });
  res.json(customers);
}

export async function getCustomer(req: Request, res: Response) {
  const id = Number(req.params.id);
  const customer = await prisma.customer.findUnique({ where: { id }, include: { subscriptions: true } });
  if (!customer) return res.status(404).json({ message: "Not found" });
  res.json(customer);
}

export async function createCustomer(req: Request, res: Response) {
  const { name, email, phone, address } = req.body as { name: string; email?: string; phone?: string; address?: string };
  if (!name) return res.status(400).json({ message: "name is required" });
  const customer = await prisma.customer.create({ data: { name, email, phone, address } });
  res.status(201).json(customer);
}

export async function updateCustomer(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { name, email, phone, address } = req.body as { name?: string; email?: string; phone?: string; address?: string };
  const customer = await prisma.customer.update({ where: { id }, data: { name, email, phone, address } });
  res.json(customer);
}

export async function deleteCustomer(req: Request, res: Response) {
  const id = Number(req.params.id);
  await prisma.customer.delete({ where: { id } });
  res.status(204).send();
}
