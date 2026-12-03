import { useState } from "react";
import { useLocation } from "wouter";
import {
  GraduationCap,
  BookOpen,
  FileUp,
  Award,
  Bell,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Users,
  Sparkles,
  Sun,
  Moon,
  Clock,
  FolderKanban,
  BarChart3,
} from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

type PreviewRole = "student" | "lecturer" | "admin";

const previewData: Record<
  PreviewRole,
  {
    greeting: string;
    subtitle: string;
    initials: string;
    stats: { label: string; value: string; tone: string }[];
    items: { code: string; title: string; meta: string; progress: number }[];
    notice: string;
  }
> = {
  student: {
    greeting: "Welcome back, John",
    subtitle: "B.Sc. Computer Science · 300 Level",
    initials: "JD",
    stats: [
      { label: "Enrolled Courses", value: "6", tone: "text-emerald-600 dark:text-emerald-400" },
      { label: "Pending Tasks", value: "2", tone: "text-amber-600 dark:text-amber-400" },
      { label: "Average Score", value: "84%", tone: "text-sky-600 dark:text-sky-400" },
    ],
    items: [
      { code: "CSC 301", title: "Data Structures & Algorithms", meta: "12 Materials · 1 Due Soon", progress: 78 },
      { code: "MTH 305", title: "Numerical Analysis I", meta: "8 Materials · Up to date", progress: 64 },
    ],
    notice: "Mid-semester continuous assessment schedule has been published.",
  },
  lecturer: {
    greeting: "Dr. Abubakar's Workspace",
    subtitle: "Department of Computer Science",
    initials: "DA",
    stats: [
      { label: "Active Courses", value: "4", tone: "text-emerald-600 dark:text-emerald-400" },
      { label: "Enrolled Students", value: "184", tone: "text-sky-600 dark:text-sky-400" },
      { label: "Needs Grading", value: "14", tone: "text-amber-600 dark:text-amber-400" },
    ],
    items: [
      { code: "CSC 301", title: "Data Structures & Algorithms", meta: "76 Students · 9 Pending", progress: 88 },
      { code: "CSC 402", title: "Software Engineering II", meta: "62 Students · 5 Pending", progress: 74 },
    ],
    notice: "Final examination grading deadline is June 24.",
  },
  admin: {
    greeting: "University Administration",
    subtitle: "BHU E-Learning System Overview",
    initials: "AD",
    stats: [
      { label: "Active Users", value: "5,240", tone: "text-emerald-600 dark:text-emerald-400" },
      { label: "Total Courses", value: "142", tone: "text-sky-600 dark:text-sky-400" },
      { label: "Submissions", value: "1,980", tone: "text-amber-600 dark:text-amber-400" },
    ],
    items: [
      { code: "FACULTY", title: "Faculty of Science & Computing", meta: "48 Active Courses · 1,420 Students", progress: 92 },
      { code: "FACULTY", title: "Faculty of Social Sciences", meta: "36 Active Courses · 1,180 Students", progress: 85 },
    ],
    notice: "Second semester course registration window is open.",
  },
};

export default function LandingPage() {
  const [, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [previewRole, setPreviewRole] = useState<PreviewRole>("student");

  const activePreview = previewData[previewRole];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <GraduationCap className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <div className="font-display text-base font-bold tracking-tight leading-none">
                BHU Learning Hub
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5 leading-none">
                Bingham University, Karu
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </a>
            <a
              href="#portals"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Portals
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => navigate("/login")}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 sm:px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:opacity-95 transition-all cursor-pointer"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 bg-campus-grid opacity-70 pointer-events-none" />
        <div
          className="absolute -top-40 right-0 h-[520px] w-[520px] rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ background: "radial-gradient(circle, hsl(var(--primary)), transparent 70%)" }}
        />
        <div
          className="absolute -bottom-32 -left-24 h-[400px] w-[400px] rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ background: "radial-gradient(circle, hsl(var(--gold)), transparent 70%)" }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                Official Digital Campus · Bingham University, Karu
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                Academic Excellence,{" "}
                <span className="bg-gradient-to-r from-primary via-emerald-600 to-amber-600 dark:from-emerald-400 dark:to-amber-300 bg-clip-text text-transparent">
                  Connected Everywhere.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Your unified academic hub for lecture materials, online assignment submissions, real-time grades, and official department announcements.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate("/login")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:opacity-95 transition-all cursor-pointer"
                >
                  Access Student Portal
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate("/login")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground hover:bg-accent transition-all cursor-pointer"
                >
                  Faculty & Admin Sign In
                </button>
              </div>

              {/* Campus Highlights */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border/80 pt-7">
                <div>
                  <div className="font-display text-2xl font-bold text-foreground">3 Roles</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Tailored workspaces</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-foreground">24/7</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Anywhere campus access</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-foreground">Real-Time</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Grades & updates</div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Portal Preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl border border-border bg-card shadow-2xl shadow-black/5 dark:shadow-black/40 overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 font-mono text-[11px] text-muted-foreground hidden sm:inline">
                      portal.bhu.edu.ng/{previewRole}
                    </span>
                  </div>

                  {/* Role Switcher Tabs */}
                  <div className="inline-flex rounded-lg bg-background p-0.5 border border-border">
                    {(["student", "lecturer", "admin"] as PreviewRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => setPreviewRole(r)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                          previewRole === r
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-base font-bold text-foreground">
                        {activePreview.greeting}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {activePreview.subtitle}
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-display text-xs font-bold shadow-sm">
                      {activePreview.initials}
                    </div>
                  </div>

                  {/* KPI Row */}
                  <div className="grid grid-cols-3 gap-3">
                    {activePreview.stats.map((s) => (
                      <div
                        key={s.label}
                        className="rounded-xl border border-border bg-background/70 p-3"
                      >
                        <div className={`font-display text-xl font-bold ${s.tone}`}>
                          {s.value}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Course / Faculty Rows */}
                  <div className="space-y-2.5">
                    {activePreview.items.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-xl border border-border bg-muted/30 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="rounded-lg bg-primary/12 px-2 py-1 font-mono text-[11px] font-semibold text-primary shrink-0">
                              {item.code}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-foreground">
                                {item.title}
                              </p>
                              <p className="truncate text-[11px] text-muted-foreground">
                                {item.meta}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-bold text-primary shrink-0">
                            {item.progress}%
                          </span>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-500 transition-all duration-500"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Notice Strip */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/[0.06] px-3.5 py-3">
                    <Bell className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs text-foreground/90 leading-relaxed">
                      <span className="font-semibold">Campus Notice:</span> {activePreview.notice}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Platform Capabilities
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything needed for modern university learning.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Designed around Bingham University workflows so students and lecturers spend less time on administration and more time learning.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "Course & Material Hub",
              desc: "Browse enrolled courses and access lecture slides, PDFs, reading lists, and video links in one structured repository.",
            },
            {
              icon: FileUp,
              title: "Digital Assignment Workflow",
              desc: "Clear due dates, instant online submission tracking, and inline lecturer feedback without paper bottlenecks.",
            },
            {
              icon: Award,
              title: "Live Gradebook & Results",
              desc: "View verified scores, letter grades, and academic averages as soon as lecturers publish assessments.",
            },
            {
              icon: Bell,
              title: "Targeted Announcements",
              desc: "Separate university-wide notices and course-specific updates so critical exam or class updates never get lost.",
            },
            {
              icon: ShieldCheck,
              title: "Role-Secured Access",
              desc: "Dedicated permissions for Students, Lecturers, and Administrators backed by encrypted JWT sessions.",
            },
            {
              icon: BarChart3,
              title: "Academic Insights",
              desc: "At-a-glance dashboards summarizing course enrollments, pending grading queues, and platform activity.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Role Portals */}
      <section
        id="portals"
        className="border-y border-border/70 bg-muted/40 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Three Dedicated Workspaces
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built for every member of campus.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                role: "Students",
                badge: "Learning & Progress",
                icon: GraduationCap,
                accent: "border-emerald-500/30 bg-emerald-500/5",
                iconBg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                items: [
                  "Browse & enroll in semester courses",
                  "Download lecture notes & study links",
                  "Submit assignments before deadlines",
                  "Track grades, scores & announcements",
                ],
              },
              {
                role: "Lecturers",
                badge: "Teaching & Assessment",
                icon: FolderKanban,
                accent: "border-sky-500/30 bg-sky-500/5",
                iconBg: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                items: [
                  "Create courses & view enrolled rosters",
                  "Upload PDFs, docs, videos & resources",
                  "Publish assignments & grade submissions",
                  "Record course results & post notices",
                ],
              },
              {
                role: "Administrators",
                badge: "Governance & Oversight",
                icon: Users,
                accent: "border-amber-500/30 bg-amber-500/5",
                iconBg: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                items: [
                  "Provision, activate & manage user accounts",
                  "Monitor every course across departments",
                  "Track university-wide engagement stats",
                  "Broadcast general campus announcements",
                ],
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.role}
                  className={`flex flex-col justify-between rounded-2xl border bg-card p-7 shadow-xs ${card.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-foreground">
                      {card.role}
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {card.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => navigate("/login")}
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
                  >
                    Sign in to {card.role} Portal
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works + CTA */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 mb-14">
          {[
            {
              step: "01",
              title: "Sign in with university credentials",
              desc: "Use your @bhu.edu.ng account assigned by the administration to enter your role-specific dashboard.",
              icon: ShieldCheck,
            },
            {
              step: "02",
              title: "Enroll & access course resources",
              desc: "Join your registered semester courses to unlock lecture materials, assignment briefs, and notices.",
              icon: BookOpen,
            },
            {
              step: "03",
              title: "Submit work & monitor performance",
              desc: "Upload deliverables before the deadline and view your graded feedback and results immediately.",
              icon: Clock,
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                    STEP {s.step}
                  </span>
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="font-display text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>

        {/* CTA Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e3f22] via-[#175b33] to-[#1f7542] px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to step into your digital classroom?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-emerald-100/85">
              Sign in with your Bingham University account to access courses, submissions, and academic records.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-[#144d2b] shadow-lg hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              Sign In to Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4 text-amber-300" />
            </div>
            <span className="font-display text-sm font-bold text-foreground">
              BHU Learning Hub
            </span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Bingham University · Karu, Nasarawa State, Nigeria · © {new Date().getFullYear()} BHU E-Learning
          </p>
        </div>
      </footer>
    </div>
  );
}
