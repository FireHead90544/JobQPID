import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

const mentors = [
    {
        name: "Arjun Mehta",
        company: "Google",
        role: "Senior Software Engineer",
        bio: "6+ years building scalable backend systems at Google. Previously at a YC startup. Mentored 50+ engineers through system design interviews and career transitions.",
        imageUrl: null,
        expertise: [
            { techRole: "BACKEND", roleType: "FULLTIME" },
            { techRole: "BACKEND", roleType: "INTERNSHIP" },
            { techRole: "FULLSTACK", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Priya Sharma",
        company: "Microsoft",
        role: "Frontend Lead",
        bio: "Leading a team of 12 frontend engineers at Microsoft Teams. Expert in React, performance optimization, and accessible design. Passionate about helping freshers break into product companies.",
        imageUrl: null,
        expertise: [
            { techRole: "FRONTEND", roleType: "FULLTIME" },
            { techRole: "FRONTEND", roleType: "INTERNSHIP" },
            { techRole: "FULLSTACK", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Rahul Verma",
        company: "Flipkart",
        role: "Staff Engineer",
        bio: "Built Flipkart's recommendation engine from scratch. 8 years in full-stack development. Specializes in high-traffic e-commerce systems and data-heavy backends.",
        imageUrl: null,
        expertise: [
            { techRole: "FULLSTACK", roleType: "FULLTIME" },
            { techRole: "BACKEND", roleType: "FULLTIME" },
            { techRole: "DATA_ANALYST", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Sneha Iyer",
        company: "Razorpay",
        role: "Senior QA Engineer",
        bio: "Automation-first engineer. Built CI/CD pipelines and test frameworks at Razorpay. Helped transition the company from manual to 95% automated testing.",
        imageUrl: null,
        expertise: [
            { techRole: "QA", roleType: "FULLTIME" },
            { techRole: "QA", roleType: "INTERNSHIP" },
            { techRole: "BACKEND", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Karthik Nair",
        company: "Amazon",
        role: "SDE-2",
        bio: "Working on AWS Lambda internals. Previously interned at Amazon and converted to full-time. Knows exactly what it takes to crack FAANG internships.",
        imageUrl: null,
        expertise: [
            { techRole: "BACKEND", roleType: "INTERNSHIP" },
            { techRole: "FULLSTACK", roleType: "INTERNSHIP" },
            { techRole: "BACKEND", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Aditi Gupta",
        company: "Swiggy",
        role: "Data Analyst Lead",
        bio: "Driving product decisions with data at Swiggy. Expert in SQL, Python analytics, and building dashboards. Mentors aspiring data analysts on real-world portfolio projects.",
        imageUrl: null,
        expertise: [
            { techRole: "DATA_ANALYST", roleType: "FULLTIME" },
            { techRole: "DATA_ANALYST", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Vikram Singh",
        company: "Atlassian",
        role: "Senior Frontend Engineer",
        bio: "Building Jira's next-gen interface. Deep expertise in React, TypeScript, and micro-frontend architecture. Runs a weekend mentorship program for tier-2 college students.",
        imageUrl: null,
        expertise: [
            { techRole: "FRONTEND", roleType: "FULLTIME" },
            { techRole: "FRONTEND", roleType: "INTERNSHIP" },
            { techRole: "FULLSTACK", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Neha Kapoor",
        company: "Zomato",
        role: "Backend Engineer",
        bio: "Works on Zomato's real-time order tracking system. Proficient in Node.js, Go, and distributed systems. Started as an intern, now mentors the next batch.",
        imageUrl: null,
        expertise: [
            { techRole: "BACKEND", roleType: "INTERNSHIP" },
            { techRole: "BACKEND", roleType: "FULLTIME" },
            { techRole: "FULLSTACK", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Rohan Das",
        company: "Cred",
        role: "Full-Stack Engineer",
        bio: "Ex-startup founder turned engineer. Loves building polished products end-to-end. Specializes in guiding career switchers and bootcamp grads into startup roles.",
        imageUrl: null,
        expertise: [
            { techRole: "FULLSTACK", roleType: "FULLTIME" },
            { techRole: "FRONTEND", roleType: "FULLTIME" },
            { techRole: "FULLSTACK", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Tanvi Reddy",
        company: "PhonePe",
        role: "QA Automation Lead",
        bio: "Built PhonePe's payment testing framework. Expert in Selenium, Cypress, and API testing. Passionate about making QA a respected, well-paid career path.",
        imageUrl: null,
        expertise: [
            { techRole: "QA", roleType: "FULLTIME" },
            { techRole: "QA", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Aisha Khan",
        company: "OpenAI",
        role: "AI Researcher",
        bio: "Working on state-of-the-art LLMs at OpenAI. Previously at DeepMind. PhD in Deep Learning. Passionate about making AI safety and engineering accessible to new grads.",
        imageUrl: null,
        expertise: [
            { techRole: "AI_ML", roleType: "FULLTIME" },
            { techRole: "AI_ML", roleType: "INTERNSHIP" },
            { techRole: "BACKEND", roleType: "FULLTIME" },
        ],
    },
    {
        name: "David Chen",
        company: "Stripe",
        role: "Senior Product Manager",
        bio: "Ex-engineer turned PM. Built the developer dashboard at Stripe. I love helping folks transition from engineering into product management successfully.",
        imageUrl: null,
        expertise: [
            { techRole: "PRODUCT_MANAGER", roleType: "FULLTIME" },
            { techRole: "PRODUCT_MANAGER", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Sarah Jenkins",
        company: "Airbnb",
        role: "Senior Product Designer",
        bio: "Design systems nerd. Scaled Airbnb's core booking experience. Mentoring aspiring designers on building portfolios that actually get interviews.",
        imageUrl: null,
        expertise: [
            { techRole: "UI_UX", roleType: "FULLTIME" },
            { techRole: "UI_UX", roleType: "INTERNSHIP" },
            { techRole: "FRONTEND", roleType: "INTERNSHIP" },
        ],
    },
    {
        name: "Marcus Wei",
        company: "Meta",
        role: "ML Engineer",
        bio: "Optimizing Instagram's discovery algorithms. Expert in PyTorch and large-scale recommendation systems. Helps students crack ML system design interviews.",
        imageUrl: null,
        expertise: [
            { techRole: "AI_ML", roleType: "FULLTIME" },
            { techRole: "DATA_ANALYST", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Chloe Smith",
        company: "Notion",
        role: "Lead Designer",
        bio: "Obsessed with micro-interactions and typography. Led the redesign of Notion's AI interface. Specialized in crafting minimal, beautiful, highly-functional software.",
        imageUrl: null,
        expertise: [
            { techRole: "UI_UX", roleType: "FULLTIME" },
        ],
    },
    {
        name: "Ryan Patel",
        company: "Uber",
        role: "Group Product Manager",
        bio: "Managing the core rides mapping team. 10 years of PM experience across Google and Uber. Highly experienced in mock interviews and product strategy case studies.",
        imageUrl: null,
        expertise: [
            { techRole: "PRODUCT_MANAGER", roleType: "FULLTIME" },
            { techRole: "PRODUCT_MANAGER", roleType: "INTERNSHIP" },
        ],
    },
];

function generateTimeSlots(mentorId: string) {
    const slots = [];
    const times = [
        { start: "10:00", end: "10:30" },
        { start: "11:00", end: "11:30" },
        { start: "14:00", end: "14:30" },
        { start: "16:00", end: "16:30" },
        { start: "18:00", end: "18:30" },
    ];

    for (let day = 1; day <= 5; day++) {
        const shuffled = [...times].sort(() => 0.5 - Math.random());
        const picked = shuffled.slice(0, 3);
        for (const time of picked) {
            slots.push({
                mentorId,
                dayOfWeek: day,
                startTime: time.start,
                endTime: time.end,
                isBooked: false,
            });
        }
    }
    return slots;
}

async function main() {
    console.log("seeding database...");

    // clear old data
    await prisma.booking.deleteMany();
    await prisma.timeSlot.deleteMany();
    await prisma.mentorExpertise.deleteMany();
    await prisma.mentor.deleteMany();

    for (const m of mentors) {
        const mentor = await prisma.mentor.create({
            data: {
                name: m.name,
                company: m.company,
                role: m.role,
                bio: m.bio,
                imageUrl: m.imageUrl,
            },
        });

        for (const exp of m.expertise) {
            await prisma.mentorExpertise.create({
                data: {
                    mentorId: mentor.id,
                    techRole: exp.techRole,
                    roleType: exp.roleType,
                },
            });
        }

        const slots = generateTimeSlots(mentor.id);
        for (const slot of slots) {
            await prisma.timeSlot.create({ data: slot });
        }
    }

    console.log(`seeded ${mentors.length} mentors with time slots`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
