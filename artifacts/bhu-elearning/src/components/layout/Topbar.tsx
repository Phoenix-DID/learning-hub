import { Menu, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TopbarProps {
  onMenuClick: () => void;
}

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  lecturer: "Lecturer",
  student: "Student",
};

const roleBadgeClass: Record<string, string> = {
  admin: "bg-amber-100 text-amber-800 border-amber-200",
  lecturer: "bg-blue-100 text-blue-800 border-blue-200",
  student: "bg-green-100 text-green-800 border-green-200",
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  function handleLogout() {
    logout();
    setLocation("/login");
  }

  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4 shadow-sm">
      <button
        className="rounded-md p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
        onClick={onMenuClick}
        data-testid="button-menu-toggle"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1 lg:flex-none" />

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-900" data-testid="text-username">
              {user?.name}
            </p>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${roleBadgeClass[user?.role ?? "student"]}`}
              data-testid="text-role"
            >
              {roleLabels[user?.role ?? "student"]}
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-gray-500 hover:text-red-600"
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="ml-1 hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
