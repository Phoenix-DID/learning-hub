import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";

interface Slot { id: number; courseName: string | null; courseCode: string | null; dayOfWeek: number; startTime: string; endTime: string; venue: string; }

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function Timetable() {
  const [slots, setSlots] = useState<Slot[]>([]);
  useEffect(() => { apiFetch<Slot[]>("/timetable").then(setSlots).catch(() => setSlots([])); }, []);

  const byDay = DAYS.map((name, idx) => ({ name, idx, items: slots.filter(s => s.dayOfWeek === idx).sort((a, b) => a.startTime.localeCompare(b.startTime)) }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader title="Timetable" description="Your weekly class schedule" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {byDay.map(d => (
            <div key={d.idx} className="rounded-2xl border bg-card p-4">
              <h3 className="font-semibold text-sm mb-2">{d.name}</h3>
              {d.items.length === 0 ? <p className="text-xs text-muted-foreground">No classes</p> :
                d.items.map(s => (
                  <div key={s.id} className="rounded-lg border bg-muted/30 p-2.5 mb-2">
                    <p className="font-medium text-sm">{s.courseName}{s.courseCode ? ` (${s.courseCode})` : ""}</p>
                    <p className="text-xs text-muted-foreground">{s.startTime}–{s.endTime}{s.venue ? ` · ${s.venue}` : ""}</p>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
