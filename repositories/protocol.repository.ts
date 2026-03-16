import { prisma } from "@/lib/db";

const PREFIX = "REV";
const YEAR = new Date().getFullYear();

export async function generateProtocol(): Promise<string> {
  const lastOrder = await prisma.order.findFirst({
    where: { protocol: { startsWith: `${PREFIX}-${YEAR}-` } },
    orderBy: { createdAt: "desc" },
    select: { protocol: true },
  });

  let nextNumber = 1;
  if (lastOrder) {
    const match = lastOrder.protocol.match(new RegExp(`${PREFIX}-${YEAR}-(\\d+)`));
    if (match) nextNumber = parseInt(match[1], 10) + 1;
  }

  const padded = String(nextNumber).padStart(4, "0");
  return `${PREFIX}-${YEAR}-${padded}`;
}

export async function findOrderByProtocol(protocol: string) {
  const normalized = protocol.trim().toUpperCase();
  return prisma.order.findUnique({
    where: { protocol: normalized },
    include: {
      items: {
        include: { product: true },
      },
    },
  });
}
