import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, BookOpen, Bell, FileText, Upload,
  ClipboardList, Award, GraduationCap, X, Download, CheckSquare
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
  { label: "Announcements", href: "/admin/announcements", icon: Bell },
];

const lecturerNav: NavItem[] = [
  { label: "Dashboard", href: "/lecturer", icon: LayoutDashboard },
  { label: "My Courses", href: "/lecturer/courses", icon: BookOpen },
  { label: "Materials", href: "/lecturer/materials", icon: Upload },
  { label: "Assignments", href: "/lecturer/assignments", icon: ClipboardList },
  { label: "Submissions", href: "/lecturer/submissions", icon: FileText },
  { label: "Results", href: "/lecturer/results", icon: Award },
  { label: "Announcements", href: "/lecturer/announcements", icon: Bell },
];

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student", icon: LayoutDashboard },
  { label: "Courses", href: "/student/courses", icon: BookOpen },
  { label: "Materials", href: "/student/materials", icon: Download },
  { label: "Assignments", href: "/student/assignments", icon: CheckSquare },
  { label: "Results", href: "/student/results", icon: Award },
  { label: "Announcements", href: "/student/announcements", icon: Bell },
];

const navByRole: Record<string, NavItem[]> = {
  admin: adminNav,
  lecturer: lecturerNav,
  student: studentNav,
};

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  const navItems = navByRole[user?.role ?? "student"] ?? [];

  return (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-white/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none text-white">BHU</p>
            <p className="text-xs text-white/70 leading-none mt-0.5">E-Learning</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-white/70 hover:text-white lg:hidden"
            data-testid="button-close-sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* University name */}
      <div className="px-4 py-3 border-b border-sidebar-border">
        <p className="text-xs text-white/60 uppercase tracking-wider">Bingham University, Karu</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sidebar-primary text-white"
                      : "text-white/80 hover:bg-sidebar-accent hover:text-white"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-sidebar-border">
        <p className="text-xs text-white/50">BHU E-Learning v1.0</p>
      </div>
    </aside>
  );
}
