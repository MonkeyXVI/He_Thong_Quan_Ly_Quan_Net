"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function getStaff() {
  return await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, username: true, fullName: true, role: true, createdAt: true }
  })
}

export async function addStaff(data: { username: string, fullName: string, role: string, passwordOrigin: string }) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") throw new Error("Chỉ admin mới có quyền thêm nhân viên")
  
  const hashedPassword = await bcrypt.hash(data.passwordOrigin, 10)
  const staff = await prisma.user.create({
    data: {
      username: data.username,
      fullName: data.fullName,
      role: data.role,
      password: hashedPassword
    }
  })
  revalidatePath("/dashboard/staff")
  return staff
}

export async function deleteStaff(id: string) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== "ADMIN") throw new Error("Chỉ admin mới có quyền xóa nhân viên")
  
  await prisma.user.delete({ where: { id } })
  revalidatePath("/dashboard/staff")
}
