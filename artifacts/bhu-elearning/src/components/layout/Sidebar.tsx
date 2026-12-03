import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Bell,
  FileText,
  Upload,
  ClipboardList,
  Award,
  GraduationCap,
  X,
  Download,
  CheckSquare,
  Sparkles,
  MessageSquare,
  Megaphone,
  TrendingUp,
  CreditCard,
  CalendarCheck,
  FileQuestion,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Fees & Billing", href: "/admin/fees", icon: CreditCard },
  { label: "Announcements", href: "/admin/announcements", icon: Bell },
];

const lecturerNav: NavItem[] = [
  { label: "Dashboard", href: "/lecturer", icon: LayoutDashboard },
  { label: "My Courses", href: "/lecturer/courses", icon: BookOpen },
  { label: "Materials", href: "/lecturer/materials", icon: Upload },
  { label: "Assignments", href: "/lecturer/assignments", icon: ClipboardList },
  { label: "Submissions", href: "/lecturer/submissions", icon: FileText },
  { label: "Results", href: "/lecturer/results", icon: Award },
  { label: "Tests", href: "/lecturer/tests", icon: FileQuestion },
  { label: "Exams", href: "/lecturer/exams", icon: GraduationCap },
  { label: "Attendance", href: "/lecturer/attendance", icon: CalendarCheck },
  { label: "Forum", href: "/lecturer/forum", icon: MessageSquare },
  { label: "Announcements", href: "/lecturer/announcements", icon: Bell },
];

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student", icon: LayoutDashboard },
  { label: "Courses", href: "/student/courses", icon: BookOpen },
  { label: "Timetable", href: "/student/timetable", icon: CalendarDays },
  { label: "Materials", href: "/student/materials", icon: Download },
  { label: "Assignments", href: "/student/assignments", icon: CheckSquare },
  { label: "Results", href: "/student/results", icon: Award },
  { label: "Progress", href: "/student/progress", icon: TrendingUp },
  { label: "Forum", href: "/student/forum", icon: MessageSquare },
  { label: "News & Updates", href: "/student/news", icon: Megaphone },
  { label: "Announcements", href: "/student/announcements", icon: Bell },
  { label: "Fees & Payments", href: "/student/fees", icon: CreditCard },
];

const navByRole: Record<string, NavItem[]> = {
  admin: adminNav,
  lecturer: lecturerNav,
  student: studentNav,
};

const portalLabelByRole: Record<string, string> = {
  admin: "Admin Console",
  lecturer: "Faculty Portal",
  student: "Student Portal",
};

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  const role = user?.role ?? "student";
  const navItems = navByRole[role] ?? [];

  const initials = (user?.name ?? "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <aside className="flex h-full w-64 flex-col bg-gradient-to-b from-[#0d3b20] via-[#114628] to-[#0a2d18] dark:from-[#091b10] dark:via-[#0b2013] dark:to-[#07140c] text-white border-r border-white/10 select-none">
      {/* Header / University Brand */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
        <Link href={`/${role}`} onClick={onClose} className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 shadow-inner transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-white leading-none">
              BHU Learning Hub
            </p>
            <p className="text-[11px] text-emerald-200/75 leading-none mt-1">
              Bingham University, Karu
            </p>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white lg:hidden transition-colors"
            data-testid="button-close-sidebar"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Portal Badge */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between rounded-xl bg-white/[0.07] px-3 py-2 ring-1 ring-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/90">
              {portalLabelByRole[role]}
            </span>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-emerald-200/50">
          Navigation
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-white/15 text-white shadow-sm ring-1 ring-white/15"
                      : "text-emerald-100/75 hover:bg-white/[0.08] hover:text-white"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-amber-300" />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? "text-amber-300" : "text-emerald-200/70 group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-white/10 bg-black/15">
        <div className="flex items-center gap-3 rounded-xl px-2.5 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/25 ring-1 ring-emerald-300/30 text-xs font-bold text-emerald-100">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-emerald-200/65">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between px-2.5 text-[10px] text-emerald-200/45">
          <span>BHU Digital Campus</span>
          <span className="font-mono">v2.0</span>
        </div>
      </div>
    </aside>
  );
}
