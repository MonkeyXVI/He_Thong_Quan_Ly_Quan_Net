const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: hashedPassword, fullName: 'Quản trị viên', role: 'ADMIN' },
  });
  
  const existingPCs = await prisma.computer.count();
  if (existingPCs === 0) {
    for (let i = 1; i <= 20; i++) {
       await prisma.computer.create({
         data: {
           name: `PC-${i.toString().padStart(2, '0')}`,
           group: i <= 5 ? 'VIP' : 'NORMAL',
           status: 'IDLE',
           pricePerHour: i <= 5 ? 10000 : 5000
         }
       })
    }
  }
  console.log("Admin và PC Data seeded successfully!");
}
main().then(() => prisma.$disconnect()).catch(e => { console.error(e); process.exit(1); });
