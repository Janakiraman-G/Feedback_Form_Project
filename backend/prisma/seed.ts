import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Default Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kaufeedback.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      password: hashedAdminPassword,
      name: 'System Admin',
    },
    create: {
      email: adminEmail,
      password: hashedAdminPassword,
      name: 'System Admin',
    },
  });
  console.log(`Admin user seeded: ${admin.email}`);

  // 2. Seed Locations
  const locationsData = [
    'Main Building - Block A',
    'West Wing - OPD',
    'East Wing - Inpatient Clinic',
    'Emergency & Trauma Center',
  ];

  const locations = [];
  for (const name of locationsData) {
    const loc = await prisma.location.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    locations.push(loc);
  }
  console.log(`Seeded ${locations.length} locations`);

  // 3. Seed Departments & Services
  const departmentsData = [
    {
      name: 'Cardiology',
      services: ['Dr. Alan Smith (Consultant)', 'Echocardiography Lab', 'Cardiac ICU Care'],
    },
    {
      name: 'Pediatrics',
      services: ['Dr. Sarah Connor (Pediatrician)', 'Vaccination Clinic', 'Neonatal ICU (NICU)'],
    },
    {
      name: 'Orthopedics',
      services: ['Dr. John Doe (Surgeon)', 'Physiotherapy & Rehab', 'Fracture Clinic'],
    },
    {
      name: 'General Medicine',
      services: ['Dr. Emily Watson (GP)', 'Routine Health Checkup', 'Geriatric Consultation'],
    },
    {
      name: 'Emergency Services',
      services: ['Dr. Robert Stark (ER Lead)', 'Triage & Immediate Care', 'Trauma Resuscitation'],
    },
  ];

  for (const deptData of departmentsData) {
    const dept = await prisma.department.upsert({
      where: { name: deptData.name },
      update: {},
      create: { name: deptData.name },
    });

    for (const serviceName of deptData.services) {
      await prisma.service.upsert({
        where: {
          name_departmentId: {
            name: serviceName,
            departmentId: dept.id,
          },
        },
        update: {},
        create: {
          name: serviceName,
          departmentId: dept.id,
        },
      });
    }
  }
  console.log(`Seeded departments and services.`);
  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
