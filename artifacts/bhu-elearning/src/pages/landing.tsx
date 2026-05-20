import { useLocation } from "wouter";

export default function LandingPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen" style={{ fontFamily: "system-ui, sans-serif", background: "#ffffff" }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-12 py-5 bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
          >
            <span className="text-white text-lg">🎓</span>
          </div>
          <div>
            <div className="font-black text-gray-900 text-base leading-tight">BHU E-Learning</div>
            <div className="text-xs text-gray-400 leading-tight">Bingham University</div>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <a href="#students" className="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors">Students</a>
          <a href="#lecturers" className="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors">Lecturers</a>
          <a href="#about" className="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors">About</a>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-12 pt-20 pb-24">
        <div
          className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full opacity-[0.07] pointer-events-none"
          style={{ background: "radial-gradient(circle, #2d8a4e, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full opacity-[0.05] pointer-events-none"
          style={{ background: "radial-gradient(circle, #1a5c2e, transparent 70%)" }}
        />

        <div className="relative max-w-6xl mx-auto grid grid-cols-2 gap-16 items-center">
          {/* Left copy */}
          <div>
            <div
              className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full mb-6"
              style={{ background: "#e8f5ee", color: "#1a5c2e" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Official Portal · Bingham University, Karu
            </div>

            <h1
              className="text-[3.4rem] font-black leading-none mb-6 text-gray-900"
              style={{ letterSpacing: "-2px" }}
            >
              Learn
              <span
                className="block"
                style={{
                  background: "linear-gradient(90deg, #1a5c2e, #2d8a4e, #3db864)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Without
              </span>
              Limits.
            </h1>

            <p className="text-gray-500 text-base leading-relaxed mb-8 max-w-sm">
              Your complete digital campus — access courses, submit assignments, view results, and stay connected with Bingham University from anywhere.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => navigate("/login")}
                className="px-7 py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)",
                  boxShadow: "0 8px 30px rgba(26,92,46,0.25)",
                }}
              >
                Access Student Portal
              </button>
              <button
                onClick={() => navigate("/login")}
                className="px-7 py-3.5 rounded-xl font-bold text-sm transition-all hover:bg-gray-100"
                style={{ border: "1.5px solid #e5e7eb", color: "#374151" }}
              >
                Lecturer Sign In
              </button>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 mt-8">
              <div className="flex -space-x-2">
                {["🧑🏾", "👩🏿", "🧑🏽", "👨🏾"].map((e, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-sm"
                    style={{ background: `hsl(${130 + i * 10} 40% ${70 + i * 5}%)` }}
                  >
                    {e}
                  </div>
                ))}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-800">5,000+ Students</div>
                <div className="text-xs text-gray-400">actively enrolled this semester</div>
              </div>
            </div>
          </div>

          {/* Right — dashboard preview card */}
          <div className="relative">
            <div
              className="rounded-2xl overflow-hidden shadow-2xl"
              style={{ border: "1px solid #e5e7eb" }}
            >
              {/* Fake browser bar */}
              <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-50 border-b border-gray-100">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                <div className="ml-3 flex-1 bg-white rounded-md py-1 px-3 text-xs text-gray-400 border border-gray-200">
                  portal.bhu.edu.ng/student/dashboard
                </div>
              </div>
              {/* Dashboard preview */}
              <div className="bg-white p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-bold text-gray-800 text-sm">Good morning, John 👋</div>
                    <div className="text-xs text-gray-400">Your academic overview</div>
                  </div>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
                  >
                    JD
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: "Courses", val: "5", icon: "📚", color: "#e8f5ee", text: "#1a5c2e" },
                    { label: "Assignments", val: "3", icon: "📝", color: "#fff8e1", text: "#b45309" },
                    { label: "Avg Grade", val: "B+", icon: "🏆", color: "#f0f4ff", text: "#3730a3" },
                  ].map((c) => (
                    <div key={c.label} className="rounded-xl p-3" style={{ background: c.color }}>
                      <div className="text-base mb-1">{c.icon}</div>
                      <div className="text-xl font-black" style={{ color: c.text }}>{c.val}</div>
                      <div className="text-xs font-medium mt-0.5" style={{ color: c.text, opacity: 0.7 }}>{c.label}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[
                    { name: "Introduction to Computer Science", code: "CS", progress: 72 },
                    { name: "Calculus I", code: "MT", progress: 55 },
                  ].map((c) => (
                    <div key={c.code} className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
                      >
                        {c.code}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-gray-700 truncate">{c.name}</div>
                        <div className="mt-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${c.progress}%`,
                              background: "linear-gradient(90deg, #2d8a4e, #3db864)",
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-xs font-bold" style={{ color: "#1a5c2e" }}>{c.progress}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Floating announcement badge */}
            <div
              className="absolute -bottom-4 -left-6 bg-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-2"
              style={{ border: "1px solid #e5e7eb" }}
            >
              <span className="text-lg">📢</span>
              <div>
                <div className="text-xs font-bold text-gray-800">New announcement</div>
                <div className="text-xs text-gray-400">Mid-semester exams · June 10</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section id="about" className="bg-gray-50 border-t border-b border-gray-100 py-14 px-12">
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-8">
          {[
            { icon: "📚", title: "Course Access", desc: "Enroll and access all your lecture materials in one place." },
            { icon: "📝", title: "Online Submissions", desc: "Submit assignments and get feedback digitally." },
            { icon: "📊", title: "Live Results", desc: "Your grades and results, available the moment they're entered." },
            { icon: "📢", title: "Announcements", desc: "Exam timetables, notices, and updates from your department." },
          ].map((f) => (
            <div key={f.title} className="flex flex-col gap-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-1"
                style={{ background: "#e8f5ee" }}
              >
                {f.icon}
              </div>
              <div className="font-bold text-gray-800 text-sm">{f.title}</div>
              <div className="text-gray-500 text-xs leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="px-12 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2
              className="text-4xl font-black text-gray-900 mb-3"
              style={{ letterSpacing: "-1.5px" }}
            >
              One platform,{" "}
              <span
                style={{
                  background: "linear-gradient(90deg, #1a5c2e, #2d8a4e)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                three dashboards.
              </span>
            </h2>
            <p className="text-gray-500">Every role gets exactly the tools they need.</p>
          </div>
          <div id="students" className="grid grid-cols-3 gap-6">
            {[
              {
                role: "Students",
                icon: "🎓",
                accent: "#1a5c2e",
                bg: "#f0faf4",
                border: "#c5e8d1",
                items: [
                  "Browse & enroll in courses",
                  "Download lecture materials",
                  "Submit assignments online",
                  "View grades & results",
                ],
              },
              {
                role: "Lecturers",
                icon: "🧑‍🏫",
                accent: "#155e35",
                bg: "#e8f5ee",
                border: "#a8d8bc",
                items: [
                  "Create and manage courses",
                  "Upload learning materials",
                  "Grade student work",
                  "Post department announcements",
                ],
              },
              {
                role: "Admins",
                icon: "🛡️",
                accent: "#0f4425",
                bg: "#e0f2e9",
                border: "#8fcfaa",
                items: [
                  "Manage all users",
                  "Oversee all courses",
                  "View platform statistics",
                  "Full access control",
                ],
              },
            ].map((r) => (
              <div
                key={r.role}
                id={r.role === "Lecturers" ? "lecturers" : undefined}
                className="rounded-2xl p-7"
                style={{ background: r.bg, border: `1.5px solid ${r.border}` }}
              >
                <div className="text-4xl mb-4">{r.icon}</div>
                <div className="font-black text-xl mb-5" style={{ color: r.accent }}>
                  {r.role}
                </div>
                <ul className="space-y-2.5">
                  {r.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-600">
                      <span className="mt-0.5 text-xs" style={{ color: r.accent }}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section
        className="mx-10 mb-16 rounded-3xl px-12 py-16 text-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1a5c2e, #2d8a4e)" }}
      >
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative">
          <h2
            className="text-4xl font-black text-white mb-3"
            style={{ letterSpacing: "-1.5px" }}
          >
            Ready to get started?
          </h2>
          <p className="text-green-200 mb-8 text-base">
            Sign in with your Bingham University credentials.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-10 py-4 rounded-xl font-bold text-base transition-all hover:opacity-90"
            style={{
              background: "white",
              color: "#1a5c2e",
              boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
            }}
          >
            Sign In to Portal →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
          >
            <span className="text-white text-xs">🎓</span>
          </div>
          <span className="font-bold text-gray-700 text-sm">BHU E-Learning</span>
        </div>
        <div className="text-xs text-gray-400">
          Bingham University · Karu, Nasarawa State, Nigeria · © 2025
        </div>
      </footer>
    </div>
  );
}
