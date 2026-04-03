"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function getProducts() {
  return await prisma.product.findMany({
    orderBy: { category: 'asc' }
  })
}

export async function addProduct(data: { name: string, category: string, price: number, stock: number }) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") throw new Error("Chỉ có tài khoản admin mới có thể thực hiện")
  const p = await prisma.product.create({ data })
  revalidatePath("/dashboard/products")
  return p
}

export async function deleteProduct(id: string) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") throw new Error("Chỉ có tài khoản admin mới có thể thực hiện")
  await prisma.product.delete({ where: { id } })
  revalidatePath("/dashboard/products")
}
