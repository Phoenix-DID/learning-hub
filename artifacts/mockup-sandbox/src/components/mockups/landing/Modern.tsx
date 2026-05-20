export function Modern() {
  return (
    <div className="min-h-screen" style={{ fontFamily: "system-ui, sans-serif", background: "#0d1a0f" }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-10 py-5 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)" }}
          >
            <span className="text-white text-base">🎓</span>
          </div>
          <span className="font-bold text-white text-lg tracking-tight">BHU E-Learning</span>
        </div>
        <div className="flex items-center gap-8">
          <a href="#" className="text-gray-400 text-sm hover:text-white transition-colors">Students</a>
          <a href="#" className="text-gray-400 text-sm hover:text-white transition-colors">Lecturers</a>
          <a href="#" className="text-gray-400 text-sm hover:text-white transition-colors">About</a>
          <button
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)", color: "white" }}
          >
            Sign In →
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-10 pt-24 pb-28 max-w-6xl mx-auto">
        {/* glowing blobs */}
        <div className="absolute top-10 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-20"
          style={{ background: "#2d8a4e" }} />
        <div className="absolute top-32 right-1/4 w-60 h-60 rounded-full blur-3xl opacity-15"
          style={{ background: "#1a5c2e" }} />

        <div className="relative text-center">
          <div
            className="inline-flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-full mb-8"
            style={{ background: "rgba(45,138,78,0.15)", color: "#6ee89a", border: "1px solid rgba(45,138,78,0.3)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
            Official E-Learning Portal · Bingham University, Nigeria
          </div>

          <h1 className="text-6xl font-black text-white leading-none mb-6" style={{ letterSpacing: "-2px" }}>
            Your Campus,<br />
            <span style={{ background: "linear-gradient(90deg, #4ade80, #22c55e, #16a34a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Now Digital.
            </span>
          </h1>

          <p className="text-gray-400 text-lg max-w-lg mx-auto mb-10 leading-relaxed">
            Access all your courses, assignments, grades, and university announcements — from anywhere, at any time.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              className="px-8 py-3.5 rounded-xl font-semibold text-sm transition-all"
              style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)", color: "white", boxShadow: "0 0 30px rgba(45,138,78,0.4)" }}
            >
              Access Student Portal
            </button>
            <button
              className="px-8 py-3.5 rounded-xl font-semibold text-sm transition-all"
              style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.05)" }}
            >
              Lecturer Login
            </button>
          </div>
        </div>

        {/* Dashboard preview mockup */}
        <div
          className="relative mt-16 rounded-2xl overflow-hidden mx-auto max-w-3xl"
          style={{ border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)" }}
        >
          <div className="flex items-center gap-1.5 px-4 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 opacity-70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 opacity-70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 opacity-70" />
            <span className="ml-3 text-xs text-gray-500">portal.bhu.edu.ng</span>
          </div>
          <div className="p-6 grid grid-cols-3 gap-4">
            {[
              { label: "Enrolled Courses", val: "5", icon: "📚", up: true },
              { label: "Pending Assignments", val: "3", icon: "📝", up: false },
              { label: "Average Grade", val: "B+", icon: "📊", up: true },
            ].map((c) => (
              <div key={c.label} className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="text-2xl mb-2">{c.icon}</div>
                <div className="text-2xl font-bold text-white">{c.val}</div>
                <div className="text-xs text-gray-500 mt-1">{c.label}</div>
              </div>
            ))}
            <div className="col-span-3 rounded-xl p-4" style={{ background: "rgba(45,138,78,0.1)", border: "1px solid rgba(45,138,78,0.2)" }}>
              <div className="text-xs text-green-400 font-medium mb-2">Recent Announcement</div>
              <div className="text-sm text-gray-300">Mid-semester exams start June 10th. Check your timetable in the portal.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="border-t border-b px-10 py-16" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-8">
          {[
            { icon: "🎯", title: "Role-Based Access", desc: "Separate dashboards for students, lecturers, and admins." },
            { icon: "📥", title: "Material Downloads", desc: "Instantly download lecture notes and course resources." },
            { icon: "✅", title: "Online Submissions", desc: "Submit your assignments digitally — no more paper." },
            { icon: "🏆", title: "Live Results", desc: "Grades and results published directly to your dashboard." },
          ].map((f) => (
            <div key={f.title} className="text-center">
              <div className="text-3xl mb-3">{f.icon}</div>
              <div className="text-white font-semibold text-sm mb-2">{f.title}</div>
              <div className="text-gray-500 text-xs leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="px-10 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">Built for your entire university</h2>
          <p className="text-gray-500">One platform. Three powerful dashboards.</p>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {[
            {
              role: "Students", icon: "🎓",
              gradient: "linear-gradient(135deg, rgba(45,138,78,0.15), rgba(26,92,46,0.05))",
              border: "rgba(45,138,78,0.25)",
              accent: "#4ade80",
              items: ["Browse & enroll in courses", "Submit assignments online", "Download lecture notes", "View grades instantly"],
            },
            {
              role: "Lecturers", icon: "🧑‍🏫",
              gradient: "linear-gradient(135deg, rgba(22,100,50,0.2), rgba(10,50,25,0.05))",
              border: "rgba(34,197,94,0.2)",
              accent: "#22c55e",
              items: ["Create and manage courses", "Upload learning materials", "Grade student submissions", "Post announcements"],
            },
            {
              role: "Administrators", icon: "🛡️",
              gradient: "linear-gradient(135deg, rgba(16,80,40,0.2), rgba(8,40,20,0.05))",
              border: "rgba(20,150,60,0.2)",
              accent: "#16a34a",
              items: ["Manage all users", "Oversee all courses", "Platform-wide stats", "Full access control"],
            },
          ].map((r) => (
            <div key={r.role} className="rounded-2xl p-7" style={{ background: r.gradient, border: `1px solid ${r.border}` }}>
              <div className="text-4xl mb-4">{r.icon}</div>
              <div className="font-bold text-white text-lg mb-5">{r.role}</div>
              <ul className="space-y-3">
                {r.items.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                    <span style={{ color: r.accent }} className="text-xs">✦</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-10 pb-24 text-center">
        <div
          className="max-w-2xl mx-auto rounded-3xl p-14"
          style={{ background: "linear-gradient(135deg, rgba(45,138,78,0.2), rgba(26,92,46,0.1))", border: "1px solid rgba(45,138,78,0.25)" }}
        >
          <h2 className="text-3xl font-bold text-white mb-3">Ready to sign in?</h2>
          <p className="text-gray-400 mb-8">Use your Bingham University credentials to access the portal.</p>
          <button
            className="px-10 py-4 rounded-xl font-bold text-white"
            style={{ background: "linear-gradient(135deg, #2d8a4e, #1a5c2e)", boxShadow: "0 0 40px rgba(45,138,78,0.5)" }}
          >
            Sign In to the Portal →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-10 text-center" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
        <div className="text-gray-600 text-sm">Bingham University · Karu, Nasarawa State, Nigeria · © 2025 BHU E-Learning</div>
      </footer>
    </div>
  );
}
