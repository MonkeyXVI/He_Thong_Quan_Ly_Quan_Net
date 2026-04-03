"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

import bcrypt from "bcryptjs"

export async function getMembers() {
  return await prisma.customer.findMany({
    where: { isMember: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function addMember(data: { username: string, fullName: string, phoneNumber?: string, passwordOrigin: string }) {
  const hashedPassword = await bcrypt.hash(data.passwordOrigin, 10)
  const member = await prisma.customer.create({
    data: {
      username: data.username,
      password: hashedPassword,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      isMember: true,
      balance: 0
    }
  })
  revalidatePath("/dashboard/members")
  return member
}

export async function addBalance(id: string, amount: number) {
  const member = await prisma.customer.update({
    where: { id },
    data: { balance: { increment: amount } }
  })
  revalidatePath("/dashboard/members")
  return member
}

export async function deleteMember(id: string) {
  await prisma.customer.delete({ where: { id } })
  revalidatePath("/dashboard/members")
}

export async function resetMemberPassword(id: string, newPasswordOrigin: string) {
  const hashedPassword = await bcrypt.hash(newPasswordOrigin, 10)
  const member = await prisma.customer.update({
    where: { id },
    data: { password: hashedPassword }
  })
  revalidatePath("/dashboard/members")
  return member
}
