"use server"

import prisma from "@/lib/prisma"

export async function getDashboardStats() {
  const now = new Date();
  
  // Tính mốc bắt đầu của ngày hiện tại
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  // Tính mốc bắt đầu của tháng hiện tại
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // 1. Doanh thu hôm nay
  const todaySessions = await prisma.session.aggregate({
    where: {
      status: "COMPLETED",
      endTime: {
        gte: startOfToday,
      }
    },
    _sum: {
      totalCost: true
    }
  });

  const todayOrders = await prisma.order.aggregate({
    where: {
      status: "PAID",
      createdAt: {
        gte: startOfToday,
      }
    },
    _sum: {
      totalAmount: true
    }
  });

  const todayRevenue = (todaySessions._sum.totalCost || 0) + (todayOrders._sum.totalAmount || 0);

  // 2. Thống kê máy (đang dùng / tổng)
  const totalPcs = await prisma.computer.count();
  const activePcs = await prisma.computer.count({
    where: {
      status: "IN_USE"
    }
  });

  // 3. Khách hàng mới trong tháng
  const newCustomers = await prisma.customer.count({
    where: {
      createdAt: {
        gte: startOfMonth
      }
    }
  });

  // 4. Doanh thu 7 ngày qua (để vẽ biểu đồ)
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const nextDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

    const daySession = await prisma.session.aggregate({
      where: {
        status: "COMPLETED",
        endTime: {
          gte: d,
          lt: nextDay
        }
      },
      _sum: {
        totalCost: true
      }
    });

    const dayOrder = await prisma.order.aggregate({
      where: {
        status: "PAID",
        createdAt: {
          gte: d,
          lt: nextDay
        }
      },
      _sum: {
        totalAmount: true
      }
    });

    const dayRevenue = (daySession._sum.totalCost || 0) + (dayOrder._sum.totalAmount || 0);

    // Get day name
    const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    chartData.push({
      name: dayNames[d.getDay()],
      revenue: dayRevenue
    });
  }

  // 5. Lịch sử cập nhật hệ thống / Activities
  const recentSessions = await prisma.session.findMany({
    where: { status: "COMPLETED" },
    orderBy: { endTime: "desc" },
    take: 5,
    include: { computer: true }
  });

  const activities = recentSessions.map(s => {
    return {
      id: s.id,
      message: `Đóng phiên máy ${s.computer.name} (Thu: ${(s.totalCost || 0).toLocaleString()} VNĐ)`,
      time: s.endTime || s.startTime
    }
  });

  return {
    todayRevenue,
    activePcs,
    totalPcs,
    newCustomers,
    chartData,
    activities
  };
}
