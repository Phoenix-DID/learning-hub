import { Menu, LogOut, Bell, Sun, Moon, ChevronRight, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useListAnnouncements } from "@workspace/api-client-react";

interface TopbarProps {
  onMenuClick: () => void;
}

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  lecturer: "Lecturer",
  student: "Student",
};

const roleBadgeClass: Record<string, string> = {
  admin: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
  lecturer: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  student: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
};

const routeTitles: Record<string, { section: string; title: string }> = {
  "/admin": { section: "Admin Console", title: "Overview" },
  "/admin/users": { section: "Admin Console", title: "Manage Users" },
  "/admin/courses": { section: "Admin Console", title: "Course Directory" },
  "/admin/announcements": { section: "Admin Console", title: "Announcements" },
  "/lecturer": { section: "Faculty Portal", title: "Overview" },
  "/lecturer/courses": { section: "Faculty Portal", title: "My Courses" },
  "/lecturer/materials": { section: "Faculty Portal", title: "Course Materials" },
  "/lecturer/assignments": { section: "Faculty Portal", title: "Assignments" },
  "/lecturer/submissions": { section: "Faculty Portal", title: "Submissions" },
  "/lecturer/results": { section: "Faculty Portal", title: "Results & Grading" },
  "/lecturer/announcements": { section: "Faculty Portal", title: "Announcements" },
  "/student": { section: "Student Portal", title: "Overview" },
  "/student/courses": { section: "Student Portal", title: "Course Catalog" },
  "/student/materials": { section: "Student Portal", title: "Course Materials" },
  "/student/assignments": { section: "Student Portal", title: "Assignments" },
  "/student/results": { section: "Student Portal", title: "Academic Results" },
  "/student/announcements": { section: "Student Portal", title: "Announcements" },
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();
  const { data: announcements } = useListAnnouncements({});

  const role = user?.role ?? "student";
  const currentMeta = routeTitles[location] ?? {
    section: "BHU Learning Hub",
    title: "Portal",
  };
  const recentAnnouncements = (announcements ?? []).slice(0, 4);

  const initials = (user?.name ?? "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  function handleLogout() {
    logout();
    setLocation("/login");
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border/80 bg-card/85 backdrop-blur-md px-4 sm:px-6">
      {/* Left: Mobile toggle + Dynamic Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          className="rounded-xl p-2 text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden transition-colors"
          onClick={onMenuClick}
          data-testid="button-menu-toggle"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-sm">
          <span className="text-muted-foreground font-medium">{currentMeta.section}</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="font-display font-semibold text-foreground">{currentMeta.title}</span>
        </div>
        <span className="sm:hidden font-display font-semibold text-sm text-foreground">
          {currentMeta.title}
        </span>
      </div>

      {/* Right: Actions + User */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
              aria-label="Recent announcements"
            >
              <Bell className="h-4 w-4" />
              {recentAnnouncements.length > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/40">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">
                Recent Announcements
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">
                {recentAnnouncements.length} latest
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y">
              {recentAnnouncements.length === 0 ? (
                <p className="p-4 text-xs text-muted-foreground text-center">
                  No announcements yet.
                </p>
              ) : (
                recentAnnouncements.map((a) => (
                  <div key={a.id} className="px-4 py-3 hover:bg-muted/40 transition-colors">
                    <p className="text-xs font-semibold text-foreground line-clamp-1">{a.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                      {a.content}
                    </p>
                    <p className="text-[10px] text-muted-foreground/80 mt-1">
                      {a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="border-t bg-muted/20 p-2">
              <Link
                href={`/${role}/announcements`}
                className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                View all announcements <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
          aria-label="Toggle theme"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <div className="h-5 w-px bg-border mx-0.5 hidden sm:block" />

        {/* User Profile */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20 font-display text-xs font-bold">
            {initials}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-sm font-semibold text-foreground leading-none" data-testid="text-username">
              {user?.name}
            </p>
            <span
              className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none ${roleBadgeClass[role]}`}
              data-testid="text-role"
            >
              {roleLabels[role]}
            </span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="ml-1.5 hidden sm:inline font-medium">Logout</span>
        </Button>
      </div>
    </header>
  );
}
