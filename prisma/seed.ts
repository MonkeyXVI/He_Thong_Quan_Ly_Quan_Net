import "dotenv/config"
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      fullName: 'Quản trị viên',
      role: 'ADMIN',
    },
  })

  console.log({ admin })

  // Seed sample computers
  const existingPCs = await prisma.computer.count()
  if (existingPCs === 0) {
    for (let i = 1; i <= 20; i++) {
       await prisma.computer.create({
         data: {
           name: `PC-${i.toString().padStart(2, '0')}`,
           group: i <= 5 ? 'VIP' : 'NORMAL',
           status: 'IDLE',
           pricePerHour: i <= 5 ? 10000 : 6000
         }
       })
    }
    console.log("Seeded 20 computers.")
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
