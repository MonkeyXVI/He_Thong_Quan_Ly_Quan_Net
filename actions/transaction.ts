"use server"

import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function getTransactionHistory() {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Chỉ quản trị viên mới có thể xem lịch sử giao dịch")
  }

  return await prisma.session.findMany({
    where: { status: "COMPLETED" },
    orderBy: { endTime: 'desc' },
    include: {
      computer: true,
      customer: true,
      orders: {
        include: {
          items: {
            include: { product: true }
          }
        }
      }
    }
  });
}
