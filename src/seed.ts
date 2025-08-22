import "dotenv/config";
import { prisma } from "./lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const adminEmail = "admin@example.com";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await prisma.user.create({ data: { email: adminEmail, passwordHash, role: "admin" } });
    console.log(`Created admin user: ${adminEmail} / admin123`);
  }

  const basic = await prisma.package.upsert({
    where: { id: 1 },
    update: {},
    create: { name: "Basic", description: "100 minutes + 2GB data", priceMonthly: 19.9 },
  });

  const pro = await prisma.package.upsert({
    where: { id: 2 },
    update: {},
    create: { name: "Pro", description: "Unlimited calls + 20GB data", priceMonthly: 39.9 },
  });

  const alice = await prisma.customer.create({ data: { name: "Alice", email: "alice@example.com" } });
  const bob = await prisma.customer.create({ data: { name: "Bob", email: "bob@example.com" } });

  await prisma.subscription.create({ data: { customerId: alice.id, packageId: basic.id, status: "active" } });
  await prisma.subscription.create({ data: { customerId: bob.id, packageId: pro.id, status: "active" } });

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
