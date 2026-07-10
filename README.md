# JobQPID 🎯

An intelligent (yet I-believe-crap) career companion platform that bridges the gap between your current skillset and your target role. It ingests your resume and career goals, analyzes them via an LLM, identifies actionable skill gaps, and matches you with industry mentors equipped to help you succeed. 

Built entirely for an interview assessment project (PS: Excelled UwU). Though, who ever relies on such crap? Fools. Anyways, just publishing it because why not (wasted time better be worth something lol).

<img width="1356" height="938" alt="image" src="https://github.com/user-attachments/assets/4861b816-abb6-4e2c-a61f-dd808ab5dbbe" />

## 🚀 Key Features

- **Readiness Scoring**: Get an instant percentage score on how prepared you are for a specific target role based on your uploaded resume.
- **Actionable Gap Analysis**: Identify exact missing skills in your profile (e.g., "Build a full-stack project", "Learn System Design").
- **Smart Mentor Matching**: The system dynamically evaluates your specific skill gaps against a database of mentors and explicitly explains *why* each mentor is a perfect fit for you.
- **Integrated Booking System**: View dynamic mentor availability and lock in 30-minute 1-on-1 sessions.
- **Admin Dashboard**: A secure, minimal view for managing active mentor bookings across the platform.

## 🏗 System Architecture & Flow

The application is designed to be highly responsive while aggressively protecting upstream AI rate limits. Here is how the pieces fit together under the hood:

### 1. Data Ingestion & Onboarding
Users sign up via Credentials or Google OAuth. During the onboarding flow, they input their target role, self-assessed confidence levels, and upload a PDF resume. The backend extracts raw text using `pdf-parse`.

### 2. AI Analysis Engine (Gemma 4 / Gemini)
The extracted text is pushed through a structured LLM orchestration pipeline. We use strict prompting and JSON schemas to extract exactly 10 key skills, summarize projects, generate the Readiness Score, and identify skill gaps. We batch the "Why this mentor?" explanations into a single LLM call rather than looping over mentors to reduce network overhead.

### 3. Aggressive Caching & Fallbacks
Running LLM calls on every dashboard load would immediately trigger API rate limits (or rack up bills). 
- **The Cache:** Once onboarding completes, the LLM pipeline runs *once*. The score, gaps, and mentor explanations are serialized and cached in the `ReadinessResult` table. Subsequent dashboard visits hit this cache, bypassing the LLM entirely for instant sub-10ms loads.
- **Fallbacks:** If the generative AI API goes down, the system gracefully degrades to a deterministic, math-based score calculation and serves generic mentor advice. The app *never* crashes due to upstream AI failures.

### 4. Edge-Safe Middleware Protection
Unauthenticated access is blocked at the perimeter using Next.js Middleware. Instead of booting up full Node-based auth modules, the middleware directly parses the HTTP-only JWT `authjs.session-token` cookie at the edge. This provides extremely low-latency security without the overhead of database session lookups.

### 5. Application Routes & Endpoints
Here are the major routes you can test out locally once the app is running:
- **`/` (Home)**: The landing page explaining the platform.
- **`/auth/signin` & `/auth/signup`**: The authentication portals (Credentials or Google OAuth).
- **`/onboarding`**: The core multi-step form to input your tech role, confidence level, and upload your PDF resume.
- **`/dashboard`**: The main hub where you'll see your AI Readiness Score, Gap Analysis, and your Recommended Mentors.
- **`/booking/[mentorId]`**: The calendar interface to view a specific mentor's availability and book a 30-minute slot.
- **`/admin`**: A protected route (only accessible to the `ADMIN_EMAIL` env variable) to view all active bookings across the platform.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **UI**: Tailwind CSS v4 + shadcn/ui + Framer Motion
- **Database**: SQLite (dev) / PostgreSQL (prod) + Prisma ORM v7
- **Authentication**: NextAuth.js (Auth.js v5) - Credentials & Google OAuth (JWT Session Strategy)
- **AI Integration**: Google Gemini 2.0 Flash / Gemma 4 31B (via `@google/genai` SDK)
- **Document Parsing**: `pdf-parse`

## 🏃‍♂️ Getting Started (Local Setup)

The local environment uses SQLite, making it incredibly easy to spin up without needing Docker or a managed database instance.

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

---

## 🐘 Migrating to Postgres (Production Ready)

SQLite is fantastic for development, but for Vercel or other serverless production deployments, you should switch to PostgreSQL to avoid concurrent write locks and filesystem issues. Here is exactly how to do it:

**1. Update `prisma/schema.prisma`:**
Change the provider from `sqlite` to `postgresql`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**2. Update your `.env`:**
Replace the local file path with your Neon, Supabase, or AWS RDS connection string:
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

That's it! You're ready to deploy.

## 📝 License

GNU GPL v3

> Engineered & Developed by [RudraXD](https://rudraxd.in/) 😺
