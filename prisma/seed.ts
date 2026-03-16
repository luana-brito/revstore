const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const ORDER_DEADLINE = new Date("2026-04-25T23:59:59.999Z");

async function main() {
  const admin = await prisma.adminUser.upsert({
    where: { email: "admin@revstore.com" },
    update: {},
    create: {
      name: "Admin REV",
      email: "admin@revstore.com",
      passwordHash: await bcrypt.hash("admin123", 10),
    },
  });
  console.log("Admin criado:", admin.email);

  const products = [
    {
      name: "Chapéu",
      slug: "chapeu",
      description: "Chapéu REV por encomenda.",
      price: 49.9,
      imageUrl: null,
      productType: "MADE_TO_ORDER",
      stock: 0,
      requiresSize: false,
      active: true,
      note: null,
      orderSalesDeadline: ORDER_DEADLINE,
    },
    {
      name: "Moletom",
      slug: "moletom",
      description: "Moletom REV por encomenda.",
      price: 129.9,
      imageUrl: null,
      productType: "MADE_TO_ORDER",
      stock: 0,
      requiresSize: true,
      active: true,
      note: null,
      orderSalesDeadline: ORDER_DEADLINE,
    },
    {
      name: "Blusa",
      slug: "blusa",
      description: "Blusa REV por encomenda.",
      price: 79.9,
      imageUrl: null,
      productType: "MADE_TO_ORDER",
      stock: 0,
      requiresSize: true,
      active: true,
      note: "Este modelo não é oversized",
      orderSalesDeadline: ORDER_DEADLINE,
    },
    {
      name: "Chaveiro",
      slug: "chaveiro",
      description: "Chaveiro REV - pronta entrega.",
      price: 19.9,
      imageUrl: null,
      productType: "READY_STOCK",
      stock: 100,
      requiresSize: false,
      active: true,
      note: null,
      orderSalesDeadline: null,
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }
  console.log("Produtos criados:", products.length);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
