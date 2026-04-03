"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getComputers() {
  return await prisma.computer.findMany({
    orderBy: { name: 'asc' },
    include: {
      sessions: {
        where: { status: 'ACTIVE' },
        include: {
          customer: true,
          orders: {
            include: {
              items: {
                include: { product: true }
              }
            }
          }
        }
      }
    }
  })
}

export async function updateComputerStatus(id: string, status: string) {
  const pc = await prisma.computer.update({
    where: { id },
    data: { status }
  })
  revalidatePath("/dashboard/pcs")
  revalidatePath("/dashboard")
  return pc
}
