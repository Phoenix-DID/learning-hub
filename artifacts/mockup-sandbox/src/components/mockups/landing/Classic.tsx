export function Classic() {
  return (
    <div className="min-h-screen font-sans" style={{ fontFamily: "system-ui, sans-serif" }}>
      {/* Nav */}
      <nav style={{ background: "#1a5c2e" }} className="flex items-center justify-between px-10 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
            <span className="text-white text-xl">🎓</span>
          </div>
          <span className="text-white font-bold text-xl tracking-tight">BHU E-Learning</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="text-green-200 text-sm hover:text-white transition-colors">About</a>
          <a href="#" className="text-green-200 text-sm hover:text-white transition-colors">Courses</a>
          <a href="#" className="text-green-200 text-sm hover:text-white transition-colors">Contact</a>
          <button
            style={{ background: "white", color: "#1a5c2e" }}
            className="px-5 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section
        className="relative flex flex-col items-center justify-center text-center py-28 px-6"
        style={{
          background: "linear-gradient(160deg, #1a5c2e 0%, #2d8a4e 50%, #e8f5ee 100%)",
          minHeight: "520px",
        }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <span
          className="text-xs font-semibold uppercase tracking-widest mb-4 px-4 py-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.2)", color: "white" }}
        >
          Bingham University, Karu, Nigeria
        </span>
        <h1 className="text-5xl font-extrabold text-white mb-6 leading-tight max-w-3xl">
          Learn. Grow. Succeed<br />with BHU E-Learning
        </h1>
        <p className="text-green-100 text-lg max-w-xl mb-10">
          Your complete digital campus — access courses, submit assignments, view results, and stay connected with your university, all in one place.
        </p>
        <div className="flex gap-4">
          <button
            style={{ background: "white", color: "#1a5c2e" }}
            className="px-8 py-3 rounded-lg font-semibold text-base shadow-lg hover:shadow-xl transition-shadow"
          >
            Sign In to Portal
          </button>
          <button
            style={{ border: "2px solid rgba(255,255,255,0.6)", color: "white" }}
            className="px-8 py-3 rounded-lg font-semibold text-base hover:bg-white hover:bg-opacity-10 transition-colors"
          >
            Learn More
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 px-6 border-b">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 text-center">
          {[
            { value: "5,000+", label: "Enrolled Students" },
            { value: "200+", label: "Courses Offered" },
            { value: "80+", label: "Expert Lecturers" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-extrabold mb-1" style={{ color: "#1a5c2e" }}>{s.value}</div>
              <div className="text-gray-500 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-2" style={{ color: "#1a3d1e" }}>
            Everything You Need in One Portal
          </h2>
          <p className="text-center text-gray-500 mb-12">Built for students, lecturers, and administrators alike.</p>
          <div className="grid grid-cols-3 gap-6">
            {[
              { icon: "📚", title: "Course Management", desc: "Browse, enroll, and track all your courses with ease. Access lecture materials any time." },
              { icon: "📝", title: "Assignments & Submissions", desc: "Submit assignments online, track deadlines, and receive feedback directly from your lecturers." },
              { icon: "📊", title: "Results & Grades", desc: "View your academic results and grades instantly — no waiting at notice boards." },
              { icon: "📢", title: "Announcements", desc: "Stay up to date with department notices, exam timetables, and important updates." },
              { icon: "👥", title: "Admin Dashboard", desc: "Administrators can manage users, courses, and the entire platform from a single panel." },
              { icon: "🔒", title: "Secure Access", desc: "Role-based login ensures students, lecturers, and admins each see exactly what they need." },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="text-3xl mb-3">{f.icon}</div>
                <div className="font-semibold text-gray-800 mb-2">{f.title}</div>
                <div className="text-gray-500 text-sm leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12" style={{ color: "#1a3d1e" }}>Designed for Every Role</h2>
          <div className="grid grid-cols-3 gap-6">
            {[
              { icon: "🧑‍💻", role: "Admin", color: "#1a5c2e", items: ["Manage all users", "View all courses", "Monitor platform activity"] },
              { icon: "🧑‍🏫", role: "Lecturer", color: "#2d7a3e", items: ["Create & manage courses", "Upload lecture materials", "Grade student submissions"] },
              { icon: "🎓", role: "Student", color: "#3d9e54", items: ["Enroll in courses", "Submit assignments", "View grades & results"] },
            ].map((r) => (
              <div key={r.role} className="rounded-2xl p-7 text-left" style={{ background: r.color + "12", border: `1.5px solid ${r.color}30` }}>
                <div className="text-4xl mb-3">{r.icon}</div>
                <div className="font-bold text-lg mb-4" style={{ color: r.color }}>{r.role}</div>
                <ul className="space-y-2">
                  {r.items.map((i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <span style={{ color: r.color }}>✓</span> {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: "#1a5c2e" }} className="py-16 px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
        <p className="text-green-200 mb-8">Sign in with your university credentials to access the portal.</p>
        <button
          style={{ background: "white", color: "#1a5c2e" }}
          className="px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:opacity-90 transition-opacity"
        >
          Sign In to BHU Portal
        </button>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-center py-8 text-sm">
        <div className="font-semibold text-white mb-1">Bingham University</div>
        <div>Karu, Nasarawa State, Nigeria · © 2025 BHU E-Learning</div>
      </footer>
    </div>
  );
}
