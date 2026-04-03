"use server"

import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function getRevenueReport(startDate: Date, endDate: Date) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  // 1. Lấy tất cả PC Sessions đã thanh toán
  const sessions = await prisma.session.findMany({
    where: {
      status: "COMPLETED",
      endTime: {
        gte: startDate,
        lte: endDate
      }
    }
  })

  // 2. Lấy tất cả Đơn hàng dịch vụ đã thanh toán
  const orders = await prisma.order.findMany({
    where: {
      status: "PAID",
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    },
    include: {
      items: {
        include: { product: true }
      }
    }
  })

  // 3. Tính tổng doanh thu
  const pcRevenue = sessions.reduce((sum, s) => sum + (s.totalCost || 0), 0)
  const serviceRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0)
  const totalRevenue = pcRevenue + serviceRevenue

  // 4. Gom nhóm Top 5 Sản Phẩm Bán Chạy
  const productMap = new Map<string, { name: string; quantity: number; total: number }>()

  orders.forEach(order => {
    order.items.forEach(item => {
      const pId = item.productId
      const pName = item.product.name
      const quantity = item.quantity
      const total = item.price * item.quantity

      if (!productMap.has(pId)) {
        productMap.set(pId, { name: pName, quantity: 0, total: 0 })
      }
      const existing = productMap.get(pId)!
      existing.quantity += quantity
      existing.total += total
    })
  })

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  // 5. Chuẩn bị dữ liệu CSV Export
  // Lấy chi tiết từng giao dịch
  const exportData = sessions.map(s => {
    const sessionOrders = orders.filter(o => o.sessionId === s.id)
    const svCost = sessionOrders.reduce((sum, o) => sum + o.totalAmount, 0)

    return {
      session_id: s.id,
      machine_run_time: s.totalTime,
      pc_revenue: s.totalCost || 0,
      service_revenue: svCost,
      total_revenue: (s.totalCost || 0) + svCost,
      end_time: s.endTime?.toISOString()
    }
  })

  return {
    summary: { totalRevenue, pcRevenue, serviceRevenue, sessionCount: sessions.length, orderCount: orders.length },
    topProducts,
    exportData
  }
}
