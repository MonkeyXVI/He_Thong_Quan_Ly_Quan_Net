"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"

export async function startSession(computerId: string, customerUsername?: string, customerPassword?: string, prepaidAmount?: number) {
  let customerId = null;
  if (customerUsername) {
    const customer = await prisma.customer.findUnique({ where: { username: customerUsername } });
    if (!customer) {
      throw new Error("Không tìm thấy hội viên");
    }
    if (!customerPassword || !customer.password) {
      throw new Error("Tài khoản hội viên không hợp lệ hoặc thiếu mật khẩu!");
    }
    const isValid = await bcrypt.compare(customerPassword, customer.password);
    if (!isValid) throw new Error("Mật khẩu hội viên không chính xác");

    customerId = customer.id;
  }

  const session = await prisma.session.create({
    data: {
      computerId,
      customerId,
      prepaidAmount: prepaidAmount || 0,
      status: "ACTIVE",
    }
  })

  await prisma.computer.update({
    where: { id: computerId },
    data: { status: "IN_USE" }
  })

  revalidatePath("/dashboard/pos")
  revalidatePath("/dashboard/pcs")
  revalidatePath("/dashboard")
  return session
}

export async function stopSession(computerId: string) {
  const activeSession = await prisma.session.findFirst({
    where: { computerId, status: "ACTIVE" }
  })

  if (activeSession) {
    const endTime = new Date()
    const diffMs = endTime.getTime() - activeSession.startTime.getTime()
    const diffMins = Math.round(diffMs / 60000)

    const pc = await prisma.computer.findUnique({ where: { id: computerId } })
    const isMember = activeSession.customerId != null
    const price = pc ? (isMember ? pc.memberPricePerHour : pc.pricePerHour) : 5000
    const sessionCost = (price / 60) * diffMins

    // Tính tổng tiền Dịch vụ Ăn/Uống chưa thanh toán (Orders UNPAID)
    const unpaidOrders = await prisma.order.findMany({
      where: { sessionId: activeSession.id, status: "UNPAID" }
    })
    const serviceCost = unpaidOrders.reduce((sum, order) => sum + order.totalAmount, 0)

    await prisma.session.update({
      where: { id: activeSession.id },
      data: {
        endTime,
        totalTime: diffMins,
        totalCost: sessionCost,
        status: "COMPLETED"
      }
    })

    // Đổi toàn bộ các đơn dịch vụ chưa thanh toán sang Đã thanh toán (PAID)
    if (unpaidOrders.length > 0) {
      await prisma.order.updateMany({
        where: { sessionId: activeSession.id, status: "UNPAID" },
        data: { status: "PAID" }
      })
    }

    if (isMember && activeSession.customerId) {
      // Trừ gộp tổng phí net + phí gọi dịch vụ vào tài khoản
      await prisma.customer.update({
        where: { id: activeSession.customerId },
        data: { balance: { decrement: sessionCost + serviceCost } }
      })
    }
  }

  await prisma.computer.update({
    where: { id: computerId },
    data: { status: "IDLE" }
  })

  revalidatePath("/dashboard/pos")
  revalidatePath("/dashboard/pcs")
  revalidatePath("/dashboard")
}
