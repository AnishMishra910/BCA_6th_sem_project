import { ActivityType, Priority, PrismaClient, Role, Status } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { faker } from "@faker-js/faker";
import * as bcrypt from "bcrypt";
import fs from "fs";
import { config } from "dotenv";
import path from "path";


// Load .env from the project root (one level up from prisma folder)
config({ path: path.resolve(__dirname, '../.env') });

// Verify it loaded
if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not defined in .env file');
}

console.log('✓ DATABASE_URL loaded');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
    adapter: new PrismaPg(pool),
});

async function main() {
    console.log("🌱 Starting database seeding...\n");

    // Clear existing data (optional - comment out if you want to keep existing data)
    await clearDatabase();

    // Seed in order of dependencies
    await seedUsers(30);
    await seedCategories();
    await seedComplaints(100);
    await seedAssignments();
    await seedComments(150);
    await seedComplaintActivities(200);
    await seedFeedbacks(50);

    console.log("\n✅ Database seeding completed successfully!");
}

main()
    .catch((e) => {
        console.error("❌ Error during seeding:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

// ============================================================================
// Clear Database
// ============================================================================
async function clearDatabase() {
    console.log("🗑️  Clearing existing data...");

    // Delete in reverse order of dependencies
    await prisma.feedbacks.deleteMany({});
    await prisma.complaintActivity.deleteMany({});
    await prisma.comments.deleteMany({});
    await prisma.assignments.deleteMany({});
    await prisma.complaints.deleteMany({});
    await prisma.categories.deleteMany({});
    await prisma.user.deleteMany({});

    console.log("✓ Database cleared\n");
}

// ============================================================================
// Seed Users
// ============================================================================
async function seedUsers(count = 30) {
    console.log(`👥 Seeding ${count} users...`);

    const users: any[] = [];
    const credentials: string[] = [
        "=".repeat(70),
        "SEEDED USER CREDENTIALS",
        "=".repeat(70),
        `Generated on: ${new Date().toLocaleString()}`,
        "=".repeat(70),
        ""
    ];

    // Distribution: 60% users, 30% staff, 10% admins
    const roleDistribution = [
        ...Array(Math.floor(count * 0.6)).fill(Role.USER),
        ...Array(Math.floor(count * 0.3)).fill(Role.STAFF),
        ...Array(Math.floor(count * 0.1)).fill(Role.ADMIN),
    ];

    // Ensure we have at least 1 of each role
    if (!roleDistribution.includes(Role.ADMIN)) roleDistribution.push(Role.ADMIN);
    if (!roleDistribution.includes(Role.STAFF)) roleDistribution.push(Role.STAFF);
    if (!roleDistribution.includes(Role.USER)) roleDistribution.push(Role.USER);

    for (let i = 0; i < count; i++) {
        const plainPassword = "password";
        const hashedPassword = await bcrypt.hash(plainPassword, 10);
        const email = faker.internet.email().toLowerCase();
        const role = roleDistribution[i] || Role.USER;
        const isVerified = faker.datatype.boolean(0.8); // 80% verified

        users.push({
            name: faker.person.fullName(),
            email,
            password: hashedPassword,
            role,
            verifiedAt: isVerified ? faker.date.past({ years: 1 }) : null,
            refreshToken: isVerified ? faker.string.alphanumeric(64) : null,
        });

        credentials.push(
            `Email: ${email}`,
            `Password: ${plainPassword}`,
            `Role: ${role}`,
            `Verified: ${isVerified ? "Yes" : "No"}`,
            "-".repeat(70),
            ""
        );
    }

    // Save credentials to file
    fs.writeFileSync("seeded-credentials.txt", credentials.join("\n"));

    await prisma.user.createMany({
        data: users,
        skipDuplicates: true,
    });

    console.log(`✓ Created ${count} users (credentials saved to seeded-credentials.txt)`);
}

// ============================================================================
// Seed Categories
// ============================================================================
async function seedCategories() {
    console.log("📁 Seeding categories...");

    const categories = [
        "Road Issue",
        "Water Supply",
        "Electricity",
        "Garbage Collection",
        "Public Transport",
        "Street Lighting",
        "Drainage",
        "Parks & Recreation",
        "Noise Pollution",
        "Air Pollution",
        "Building Violation",
        "Traffic Signal",
        "Pothole",
        "Illegal Dumping",
        "Other",
    ];

    await prisma.categories.createMany({
        data: categories.map((name) => ({
            name,
            createdAt: faker.date.past({ years: 2 }),
        })),
        skipDuplicates: true,
    });

    console.log(`✓ Created ${categories.length} categories`);
}

// ============================================================================
// Seed Complaints
// ============================================================================
async function seedComplaints(count = 100) {
    console.log(`📋 Seeding ${count} complaints...`);

    const users = await prisma.user.findMany({
        where: { role: Role.USER },
    });

    const categories = await prisma.categories.findMany();

    if (users.length === 0) {
        console.log("⚠️  No users found. Skipping complaints.");
        return;
    }

    // Status distribution: realistic workflow
    const statusDistribution = [
        ...Array(Math.floor(count * 0.2)).fill(Status.PENDING),
        ...Array(Math.floor(count * 0.3)).fill(Status.IN_PROGRESS),
        ...Array(Math.floor(count * 0.35)).fill(Status.RESOLVED),
        ...Array(Math.floor(count * 0.1)).fill(Status.CLOSED),
        ...Array(Math.floor(count * 0.05)).fill(Status.REJECTED),
    ];

    // Priority distribution
    const priorityDistribution = [
        ...Array(Math.floor(count * 0.1)).fill(Priority.URGENT),
        ...Array(Math.floor(count * 0.2)).fill(Priority.HIGH),
        ...Array(Math.floor(count * 0.4)).fill(Priority.MEDIUM),
        ...Array(Math.floor(count * 0.3)).fill(Priority.LOW),
    ];

    for (let i = 0; i < count; i++) {
        const status = statusDistribution[i] || Status.PENDING;
        const createdAt = faker.date.past({ years: 1 });

        // Soft delete 5% of complaints
        const isDeleted = faker.datatype.boolean(0.05);

        await prisma.complaints.create({
            data: {
                description: faker.lorem.paragraph({ min: 2, max: 5 }),
                location: faker.location.streetAddress(true),
                images: Array.from({ length: faker.number.int({ min: 0, max: 4 }) }, () =>
                    faker.image.url()
                ),
                status,
                priority: priorityDistribution[i] || Priority.MEDIUM,
                user_id: faker.helpers.arrayElement(users).id,
                category_id: faker.helpers.arrayElement(categories).id,
                created_at: createdAt,
                deleted_at: isDeleted ? faker.date.between({ from: createdAt, to: new Date() }) : null,
            },
        });
    }

    console.log(`✓ Created ${count} complaints`);
}

// ============================================================================
// Seed Assignments
// ============================================================================
async function seedAssignments() {
    console.log("👷 Seeding assignments...");

    const complaints = await prisma.complaints.findMany({
        where: {
            status: {
                in: [Status.IN_PROGRESS, Status.RESOLVED, Status.CLOSED],
            },
            deleted_at: null, // Only assign non-deleted complaints
        },
    });

    const staff = await prisma.user.findMany({
        where: { role: { in: [Role.STAFF, Role.ADMIN] } },
    });

    if (staff.length === 0) {
        console.log("⚠️  No staff found. Skipping assignments.");
        return;
    }

    let assignedCount = 0;

    for (const complaint of complaints) {
        // Skip if already assigned
        const existing = await prisma.assignments.findUnique({
            where: { complaint_id: complaint.id },
        });

        if (existing) continue;

        await prisma.assignments.create({
            data: {
                complaint_id: complaint.id,
                staff_id: faker.helpers.arrayElement(staff).id,
                assigned_at: faker.date.between({
                    from: complaint.created_at,
                    to: new Date(),
                }),
            },
        });

        assignedCount++;
    }

    console.log(`✓ Created ${assignedCount} assignments`);
}

// ============================================================================
// Seed Comments
// ============================================================================
async function seedComments(count = 150) {
    console.log(`💬 Seeding ${count} comments...`);

    const complaints = await prisma.complaints.findMany({
        where: { deleted_at: null },
        include: { user: true },
    });

    const allUsers = await prisma.user.findMany();

    if (complaints.length === 0) {
        console.log("⚠️  No complaints found. Skipping comments.");
        return;
    }

    let createdCount = 0;

    for (let i = 0; i < count; i++) {
        const complaint = faker.helpers.arrayElement(complaints);

        // Comments come from complaint owner or staff
        const isStaffComment = faker.datatype.boolean(0.6);
        const commentUser = isStaffComment
            ? faker.helpers.arrayElement(allUsers.filter(u => u.role !== Role.USER))
            : complaint.user;

        await prisma.comments.create({
            data: {
                complaint_id: complaint.id,
                user_id: commentUser.id,
                comment: faker.lorem.sentences({ min: 1, max: 3 }),
                created_at: faker.date.between({
                    from: complaint.created_at,
                    to: new Date(),
                }),
            },
        });

        createdCount++;
    }

    console.log(`✓ Created ${createdCount} comments`);
}

// ============================================================================
// Seed Complaint Activities
// ============================================================================
async function seedComplaintActivities(count = 200) {
    console.log(`📊 Seeding ${count} complaint activities...`);

    const complaints = await prisma.complaints.findMany({
        where: { deleted_at: null },
    });

    const staffUsers = await prisma.user.findMany({
        where: { role: { in: [Role.STAFF, Role.ADMIN] } },
    });

    if (complaints.length === 0 || staffUsers.length === 0) {
        console.log("⚠️  Missing complaints or staff. Skipping activities.");
        return;
    }

    let createdCount = 0;

    for (let i = 0; i < count; i++) {
        const complaint = faker.helpers.arrayElement(complaints);
        const activityType = faker.helpers.arrayElement([
            ActivityType.STATUS_CHANGE,
            ActivityType.PRIORITY_CHANGE,
        ]);

        const activityData: any = {
            complaint_id: complaint.id,
            type: activityType,
            changed_by_id: faker.helpers.arrayElement(staffUsers).id,
            note: faker.datatype.boolean(0.5) ? faker.lorem.sentence() : null,
            created_at: faker.date.between({
                from: complaint.created_at,
                to: new Date(),
            }),
        };

        if (activityType === ActivityType.STATUS_CHANGE) {
            const statuses = Object.values(Status);
            activityData.from_status = faker.helpers.arrayElement(statuses);
            activityData.to_status = faker.helpers.arrayElement(
                statuses.filter((s) => s !== activityData.from_status)
            );
        } else {
            const priorities = Object.values(Priority);
            activityData.from_priority = faker.helpers.arrayElement(priorities);
            activityData.to_priority = faker.helpers.arrayElement(
                priorities.filter((p) => p !== activityData.from_priority)
            );
        }

        await prisma.complaintActivity.create({ data: activityData });
        createdCount++;
    }

    console.log(`✓ Created ${createdCount} complaint activities`);
}

// ============================================================================
// Seed Feedbacks
// ============================================================================
async function seedFeedbacks(count = 50) {
    console.log(`⭐ Seeding ${count} feedbacks...`);

    const resolvedComplaints = await prisma.complaints.findMany({
        where: {
            status: { in: [Status.RESOLVED, Status.CLOSED] },
            deleted_at: null,
        },
        include: { user: true },
    });

    if (resolvedComplaints.length === 0) {
        console.log("⚠️  No resolved complaints found. Skipping feedbacks.");
        return;
    }

    let createdCount = 0;

    // Randomly select complaints to give feedback (avoid duplicates due to unique constraint)
    const complaintsToFeedback = faker.helpers.arrayElements(
        resolvedComplaints,
        Math.min(count, resolvedComplaints.length)
    );

    for (const complaint of complaintsToFeedback) {
        // Check if feedback already exists (unique constraint)
        const existing = await prisma.feedbacks.findUnique({
            where: {
                complaint_id_user_id: {
                    complaint_id: complaint.id,
                    user_id: complaint.user_id,
                },
            },
        });

        if (existing) continue;

        const rating = faker.number.int({ min: 1, max: 5 });
        const feedbackComments = [
            "Great service! Issue resolved quickly.",
            "Took longer than expected, but got resolved.",
            "Excellent response time.",
            "Could be better. Not fully satisfied.",
            "Very disappointed with the service.",
            "Issue was fixed perfectly. Thank you!",
            "Average service. Nothing special.",
            "Quick resolution. Highly satisfied!",
        ];

        await prisma.feedbacks.create({
            data: {
                complaint_id: complaint.id,
                user_id: complaint.user_id,
                rating,
                comment:
                    rating <= 2
                        ? faker.helpers.arrayElement(
                            feedbackComments.slice(3, 5)
                        )
                        : rating >= 4
                            ? faker.helpers.arrayElement(
                                feedbackComments.slice(0, 3)
                            )
                            : faker.helpers.arrayElement(feedbackComments),
                created_at: faker.date.between({
                    from: complaint.created_at,
                    to: new Date(),
                }),
            },
        });

        createdCount++;
    }

    console.log(`✓ Created ${createdCount} feedbacks`);
}
