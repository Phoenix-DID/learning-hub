import { Link, useParams } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useGetMyCourses } from "@workspace/api-client-react";
import { ClipboardList, CalendarCheck, TrendingUp, MessageSquare, BookOpen, GraduationCap, FileQuestion, Link as LinkIcon } from "lucide-react";

export default function StudentCourse() {
  const params = useParams();
  const id = params.id ?? "";
  const { data: myCourses } = useGetMyCourses();
  const course = (myCourses ?? []).find(c => String(c.id) === String(id));

  const links = [
    { href: `/student/course/${id}/tests`, label: "Tests", icon: FileQuestion, desc: "CBT tests & continuous assessment" },
    { href: `/student/course/${id}/exams`, label: "Exams", icon: GraduationCap, desc: "Scheduled exams & results" },
    { href: `/student/course/${id}/attendance`, label: "Attendance", icon: CalendarCheck, desc: "Your attendance record" },
    { href: `/student/course/${id}/progress`, label: "Progress Tracker", icon: TrendingUp, desc: "Cumulative tests + assignments + exams" },
    { href: `/student/assignments`, label: "Assignments", icon: ClipboardList, desc: "Submit & view graded work" },
    { href: `/student/course/${id}/forum`, label: "Forum", icon: MessageSquare, desc: "Communicate with lecturers" },
    { href: `/student/materials`, label: "Materials", icon: BookOpen, desc: "Lecture notes & resources" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title={course?.title ?? "Course"} description={course ? `${course.code} · ${course.lecturerName ?? "TBA"}` : ""} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="group rounded-2xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-md transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><l.icon className="h-5 w-5" /></div>
                <LinkIcon className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-semibold">{l.label}</h3>
              <p className="text-xs text-muted-foreground mt-1">{l.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
