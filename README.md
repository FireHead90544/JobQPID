# JobQPID 🎯

An AI-powered career companion designed to help freshers and engineers land their dream jobs. JobQPID takes your resume, goals, and confidence levels, uses AI to analyze your gaps, and matches you with real-world mentors who can help you cross the finish line.

![Dashboard Preview](public/globe.svg) *(FIXME: to be updated)*

## 🚀 Features

- **AI Readiness Scoring**: Upload your resume and get an instant score on how prepared you are for your target role.
- **Actionable Gap Analysis**: The system specifically highlights what your resume is missing (e.g., "Build a full-stack project", "Learn System Design").
- **Smart Mentor Matching**: Instead of showing random people, the analysis system matches your specific skill gaps to mentors who have explicit experience solving those problems.
- **Integrated Booking System**: View mentor availability and book sessions directly on the platform.
- **Admin Dashboard**: Minimal system view for managing all active mentor bookings.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **UI**: Tailwind CSS v4 + shadcn/ui + Framer Motion (for charts)
- **Database**: SQLite (dev) / PostgreSQL (prod) + Prisma ORM v7
- **Authentication**: NextAuth.js (Auth.js v5) - Credentials & Google OAuth
- **AI Integration**: Google Gemini 2.0 Flash / Gemma 3 27B
- **Document Parsing**: `pdf-parse`

## 🏃‍♂️ Getting Started (Local Setup)

Built using SQLite by default so it's incredibly easy to spin up locally without needing Docker or a managed database.

**1. Clone the repository and install dependencies:**
```bash
git clone https://github.com/FireHead90544/JobQPID.git # not synced w/ repo yet
cd JobQPID
npm install
```

**2. Set up your Environment Variables:**
Rename `.env.example` to `.env` (or create a new `.env` file) and fill it out:

```bash
DATABASE_URL="file:./prisma/dev.db"

# Auth.js secret (generate one with: npx auth secret)
NEXTAUTH_SECRET="your-ultra-secure-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Google Auth (Optional, for OAuth)
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# Gemini AI (Required for Resume Parsing & Analysis)
GEMINI_API_KEY="your-gemini-api-key"

# Admin Dashboard Access (The account to provide access to the admin dashboard)
ADMIN_EMAIL="admin@domain.tld"
```

**3. Setup the Database and Seed Mentors:**
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```
*Note: The seed script generates 16 dummy mentors complete with dynamically generated availability slots so you have data to play with immediately.*

**4. Start the dev server:**
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and you're good to go!

## 🌊 The App Flow

If you're wondering how the pieces fit together:
1. **Signup**: User creates an account via credentials or Google.
2. **Onboarding**: Multi-step form where they select their role (Frontend, Designing, AI/ML, etc.), target companies, and upload a PDF resume.
3. **AI Extraction**: `pdf-parse` grabs the text, sends it to LLM Analysis Engine, and extracts exactly 10 skills and up to 3 project summaries.
4. **Scoring & Mentors**: Wait state while LLM Analysis Engine grades the profile against the target role, generates "Gaps", and explicitly explains *why* the top 5 mentors in our database are a perfect fit for this specific user.
5. **Dashboard**: The results are heavily cached in the database so subsequent loads are instant and don't burn through AI rate limits. You can hit **Restart Onboarding** at any time to explicitly wipe the cache and run the AI again.

---

## 🐘 Migrating to Postgres (Production Ready)

SQLite is fantastic for development, but for Vercel/production deployments, you'll want to switch to PostgreSQL. Here is exactly how to do it:

**1. Update `prisma/schema.prisma`:**
Change the provider from `sqlite` to `postgresql`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**2. Update your `.env`:**
Replace the local file path with your Neon/Supabase/RDS connection string:
```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"
```

**3. Remove the Better-SQLite3 Adapter config:**
In `prisma/seed.ts`, remove the BetterSqlite3 Adapter boilerplate and revert to the standard Prisma client instantiator:
```typescript
// Remove these lines:
// import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
// const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
// const prisma = new PrismaClient({ adapter });

// Use this instead:
const prisma = new PrismaClient();
```

**4. Run Migrations:**
Delete the `prisma/dev.db` file and the `prisma/migrations` folder (if they exist). Then run:
```bash
npx prisma db push
npx prisma generate
npx prisma db seed
```

That's it! 

## 📝 License

GNU GPL v3

> Engineered & Developed by [RudraXD](https://rudraxd.in/) 😺