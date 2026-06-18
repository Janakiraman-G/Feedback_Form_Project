"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
