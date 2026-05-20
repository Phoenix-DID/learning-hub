import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import LandingPage from "@/pages/landing";

import AdminDashboard from "@/pages/admin/index";
import AdminUsers from "@/pages/admin/users";
import AdminCourses from "@/pages/admin/courses";
import AdminAnnouncements from "@/pages/admin/announcements";

import LecturerDashboard from "@/pages/lecturer/index";
import LecturerCourses from "@/pages/lecturer/courses";
import LecturerMaterials from "@/pages/lecturer/materials";
import LecturerAssignments from "@/pages/lecturer/assignments";
import LecturerSubmissions from "@/pages/lecturer/submissions";
import LecturerResults from "@/pages/lecturer/results";
import LecturerAnnouncements from "@/pages/lecturer/announcements";

import StudentDashboard from "@/pages/student/index";
import StudentCourses from "@/pages/student/courses";
import StudentMaterials from "@/pages/student/materials";
import StudentAssignments from "@/pages/student/assignments";
import StudentResults from "@/pages/student/results";
import StudentAnnouncements from "@/pages/student/announcements";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />

      {/* Root — landing page for guests, dashboard redirect for logged-in users */}
      <Route path="/">
        {user ? (
          user.role === "admin" ? <Redirect to="/admin" /> :
          user.role === "lecturer" ? <Redirect to="/lecturer" /> :
          <Redirect to="/student" />
        ) : <LandingPage />}
      </Route>

      {/* Admin routes */}
      <Route path="/admin">
        {!user ? <Redirect to="/login" /> : user.role !== "admin" ? <Redirect to="/" /> : <AdminDashboard />}
      </Route>
      <Route path="/admin/users">
        {!user ? <Redirect to="/login" /> : user.role !== "admin" ? <Redirect to="/" /> : <AdminUsers />}
      </Route>
      <Route path="/admin/courses">
        {!user ? <Redirect to="/login" /> : user.role !== "admin" ? <Redirect to="/" /> : <AdminCourses />}
      </Route>
      <Route path="/admin/announcements">
        {!user ? <Redirect to="/login" /> : user.role !== "admin" ? <Redirect to="/" /> : <AdminAnnouncements />}
      </Route>

      {/* Lecturer routes */}
      <Route path="/lecturer">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerDashboard />}
      </Route>
      <Route path="/lecturer/courses">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerCourses />}
      </Route>
      <Route path="/lecturer/materials">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerMaterials />}
      </Route>
      <Route path="/lecturer/assignments">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerAssignments />}
      </Route>
      <Route path="/lecturer/submissions">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerSubmissions />}
      </Route>
      <Route path="/lecturer/results">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerResults />}
      </Route>
      <Route path="/lecturer/announcements">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerAnnouncements />}
      </Route>

      {/* Student routes */}
      <Route path="/student">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentDashboard />}
      </Route>
      <Route path="/student/courses">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentCourses />}
      </Route>
      <Route path="/student/materials">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentMaterials />}
      </Route>
      <Route path="/student/assignments">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentAssignments />}
      </Route>
      <Route path="/student/results">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentResults />}
      </Route>
      <Route path="/student/announcements">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentAnnouncements />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppRoutes />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
