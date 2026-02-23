import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Footer } from "@/components/Footer";

const features = [
  {
    icon: "🎯",
    title: "Readiness Score",
    description: "AI-powered assessment of your job readiness based on your profile, skills, and goals.",
  },
  {
    icon: "📊",
    title: "Gap Analysis",
    description: "Identify exact gaps holding you back and get actionable steps to fix them.",
  },
  {
    icon: "🤝",
    title: "Mentor Matching",
    description: "Get matched with industry experts who've been where you want to go.",
  },
  {
    icon: "📅",
    title: "Book Sessions",
    description: "One-click booking with mentors who understand your target role and company.",
  },
];

const steps = [
  { num: "01", title: "Tell us your goal", desc: "Internship or full-time? Which role? Which companies?" },
  { num: "02", title: "Get your score", desc: "AI analyzes your readiness and shows exactly where you stand." },
  { num: "03", title: "Find your mentor", desc: "We match you with the right mentor for your specific journey." },
  { num: "04", title: "Get job-ready", desc: "Book a session, close your gaps, and land the role." },
];

export default function HomePage() {
  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4F46E5]/20 via-transparent to-[#7C3AED]/10" />
        <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-[#4F46E5]/10 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-[#7C3AED]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center rounded-full border border-[#4F46E5]/20 bg-[#4F46E5]/10 px-4 py-1.5">
              <span className="text-xs font-medium text-[#4F46E5]">
                ✨ AI-Powered Career Companion
              </span>
            </div>

            <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Your Cupid for the{" "}
              <span className="gradient-text">Perfect Career</span>{" "}
              Match
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
              Stop guessing if you&apos;re ready. Get an AI-powered readiness score,
              identify your gaps, and connect with mentors who&apos;ve walked the path.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  className="gradient-bg text-white hover:opacity-90 text-base px-8 h-12 animate-pulse-glow"
                >
                  Get Job-Ready →
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-8 h-12 border-[#4F46E5]/30 hover:bg-[#4F46E5]/5"
                >
                  Find the Right Mentor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Everything you need to{" "}
            <span className="text-[#4F46E5]">land the role</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            From self-assessment to mentor booking, all in one place.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card
              key={f.title}
              className="glass-card hover:border-[#4F46E5]/30 transition-all hover:shadow-lg hover:shadow-[#4F46E5]/5 group"
            >
              <CardContent className="p-6">
                <span className="text-3xl mb-4 block group-hover:animate-float">
                  {f.icon}
                </span>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold sm:text-4xl">
              How it <span className="text-[#7C3AED]">works</span>
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="relative">
                <span className="text-5xl font-black text-[#4F46E5]/10">
                  {s.num}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* cta */}
      <section className="border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl mb-4">
            Ready to find your perfect match?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join hundreds of students who got job-ready with JobQPID.
          </p>
          <Link href="/auth/signup">
            <Button
              size="lg"
              className="gradient-bg text-white hover:opacity-90 text-base px-10 h-12"
            >
              Start for Free →
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
