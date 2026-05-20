import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListAnnouncements, useCreateAnnouncement, useDeleteAnnouncement, useGetMyCourses, getListAnnouncementsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Plus, Trash2 } from "lucide-react";

const schema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  courseId: z.string().optional(),
});
type AForm = z.infer<typeof schema>;

export default function LecturerAnnouncements() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: announcements, isLoading } = useListAnnouncements({});
  const { data: courses } = useGetMyCourses();
  const createAnnouncement = useCreateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const [open, setOpen] = useState(false);
  const { user } = { user: JSON.parse(localStorage.getItem("bhu_user") ?? "{}") };

  const form = useForm<AForm>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", content: "", courseId: "none" },
  });

  function invalidate() { qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() }); }

  function onCreate(data: AForm) {
    const courseId = data.courseId && data.courseId !== "none" ? parseInt(data.courseId) : null;
    createAnnouncement.mutate({ data: { title: data.title, content: data.content, courseId } }, {
      onSuccess: () => { toast({ title: "Announcement posted" }); setOpen(false); form.reset(); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  function onDelete(id: number) {
    if (!confirm("Delete?")) return;
    deleteAnnouncement.mutate({ id }, { onSuccess: () => { toast({ title: "Deleted" }); invalidate(); } });
  }

  const myAnnouncements = (announcements ?? []).filter(a => a.createdBy === user?.id);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Announcements</h1>
            <p className="text-sm text-muted-foreground mt-1">Post announcements to your courses</p>
          </div>
          <Button onClick={() => setOpen(true)} data-testid="button-new-announcement">
            <Plus className="h-4 w-4 mr-2" /> New Announcement
          </Button>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-xl border bg-white p-8 text-center text-muted-foreground">Loading...</div>
          ) : myAnnouncements.length === 0 ? (
            <div className="rounded-xl border bg-white p-12 text-center">
              <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No announcements posted yet.</p>
            </div>
          ) : (
            myAnnouncements.map(a => (
              <div key={a.id} className="rounded-xl border bg-white p-5 shadow-sm flex items-start justify-between gap-4" data-testid={`card-announcement-${a.id}`}>
                <div className="flex items-start gap-3 flex-1">
                  <Bell className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold">{a.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{a.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{a.courseName ?? "General"} · {new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <button onClick={() => onDelete(a.id)} className="text-red-400 hover:text-red-600" data-testid={`button-delete-${a.id}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Post Announcement</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Announcement title" data-testid="input-title" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="content" render={({ field }) => (
                <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea placeholder="Announcement content..." rows={3} data-testid="input-content" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="courseId" render={({ field }) => (
                <FormItem><FormLabel>Target Course</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger data-testid="select-course"><SelectValue placeholder="Select course" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="none">All students</SelectItem>
                      {(courses ?? []).map(c => <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>)}
                    </SelectContent>
                  </Select><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createAnnouncement.isPending} data-testid="button-submit">
                  {createAnnouncement.isPending ? "Posting..." : "Post"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
