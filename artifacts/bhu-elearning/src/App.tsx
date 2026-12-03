import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { GraduationCap } from "lucide-react";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import LandingPage from "@/pages/landing";

import AdminDashboard from "@/pages/admin/index";
import AdminUsers from "@/pages/admin/users";
import AdminCourses from "@/pages/admin/courses";
import AdminAnnouncements from "@/pages/admin/announcements";
import AdminFees from "@/pages/admin/fees";

import LecturerDashboard from "@/pages/lecturer/index";
import LecturerCourses from "@/pages/lecturer/courses";
import LecturerMaterials from "@/pages/lecturer/materials";
import LecturerAssignments from "@/pages/lecturer/assignments";
import LecturerSubmissions from "@/pages/lecturer/submissions";
import LecturerResults from "@/pages/lecturer/results";
import LecturerAnnouncements from "@/pages/lecturer/announcements";
import LecturerForum from "@/pages/lecturer/forum";
import LecturerAttendance from "@/pages/lecturer/attendance";
import LecturerAssessments from "@/pages/lecturer/assessments";

import StudentDashboard from "@/pages/student/index";
import StudentCourses from "@/pages/student/courses";
import StudentCourse from "@/pages/student/course";
import StudentMaterials from "@/pages/student/materials";
import StudentAssignments from "@/pages/student/assignments";
import StudentResults from "@/pages/student/results";
import StudentAnnouncements from "@/pages/student/announcements";
import StudentForum from "@/pages/student/forum";
import StudentAssessments from "@/pages/student/assessments";
import StudentAttendance from "@/pages/student/attendance";
import StudentProgress from "@/pages/student/progress";
import StudentFees from "@/pages/student/fees";
import StudentNews from "@/pages/student/news";
import StudentTimetable from "@/pages/student/timetable";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <GraduationCap className="h-7 w-7 animate-pulse" />
          </div>
          <p className="text-sm font-medium text-foreground">Loading BHU E-Learning...</p>
          <p className="text-xs text-muted-foreground mt-1">Preparing your workspace</p>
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
      <Route path="/admin/fees">
        {!user ? <Redirect to="/login" /> : user.role !== "admin" ? <Redirect to="/" /> : <AdminFees />}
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
      <Route path="/lecturer/forum">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerForum />}
      </Route>
      <Route path="/lecturer/attendance">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerAttendance />}
      </Route>
      <Route path="/lecturer/tests">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerAssessments kind="tests" />}
      </Route>
      <Route path="/lecturer/exams">
        {!user ? <Redirect to="/login" /> : user.role !== "lecturer" ? <Redirect to="/" /> : <LecturerAssessments kind="exams" />}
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
      <Route path="/student/news">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentNews />}
      </Route>
      <Route path="/student/forum">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentForum />}
      </Route>
      <Route path="/student/progress">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentProgress />}
      </Route>
      <Route path="/student/fees">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentFees />}
      </Route>
      <Route path="/student/timetable">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentTimetable />}
      </Route>

      {/* Course follow-ups */}
      <Route path="/student/course/:id">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentCourse />}
      </Route>
      <Route path="/student/course/:id/tests">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentAssessments kind="tests" />}
      </Route>
      <Route path="/student/course/:id/exams">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentAssessments kind="exams" />}
      </Route>
      <Route path="/student/course/:id/attendance">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentAttendance />}
      </Route>
      <Route path="/student/course/:id/progress">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentProgress />}
      </Route>
      <Route path="/student/course/:id/forum">
        {!user ? <Redirect to="/login" /> : user.role !== "student" ? <Redirect to="/" /> : <StudentForum />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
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
    </ThemeProvider>
  );
}

export default App;
