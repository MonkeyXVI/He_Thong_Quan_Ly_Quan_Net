"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createOrder(computerId: string, cart: { productId: string, quantity: number, price: number }[]) {
  if (!cart || cart.length === 0) throw new Error("Giỏ hàng trống");

  // Tìm phiên chơi đang kích hoạt trên máy tính này
  const activeSession = await prisma.session.findFirst({
    where: { computerId, status: "ACTIVE" }
  });

  if (!activeSession) {
    throw new Error("Máy hiện tại không có phiên hoạt động nào!");
  }

  // Tính tổng số tiền dịch vụ đã gọi
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Tạo đơn hàng chưa thanh toán và gộp vào session hiện tại (UNPAID)
  const order = await prisma.order.create({
    data: {
      sessionId: activeSession.id,
      totalAmount,
      status: "UNPAID",
      items: {
        create: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      }
    }
  });

  // Trừ tồn kho sản phẩm (Stock decrement)
  for (const item of cart) {
    await prisma.product.update({
      where: { id: item.productId },
      data: {
        stock: { decrement: item.quantity }
      }
    });
  }

  revalidatePath("/dashboard/pos");
  revalidatePath("/dashboard/products");
  revalidatePath("/dashboard");
  return order;
}
