import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useListUsers,
  useCreateUser,
  useActivateUser,
  useDeactivateUser,
  useDeleteUser,
  getListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Trash2, UserCheck, UserX, Search, Users, Upload } from "lucide-react";
import { CsvImportDialog } from "@/components/shared/CsvImportDialog";
import { apiFetch } from "@/lib/apiFetch";

const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(["admin", "lecturer", "student"]),
  password: z.string().min(6),
});
type UserForm = z.infer<typeof userSchema>;

const roleBadge: Record<string, string> = {
  admin: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  lecturer: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  student: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
};

type RoleFilter = "all" | "admin" | "lecturer" | "student";

export default function AdminUsers() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: users, isLoading } = useListUsers({});
  const createUser = useCreateUser();
  const activateUser = useActivateUser();
  const deactivateUser = useDeactivateUser();
  const deleteUser = useDeleteUser();
  const [open, setOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const form = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: { email: "", name: "", role: "student", password: "" },
  });

  const filtered = (users ?? []).filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
  }

  function onCreate(data: UserForm) {
    createUser.mutate(
      { data },
      {
        onSuccess: () => {
          toast({ title: "User created" });
          setOpen(false);
          form.reset();
          invalidate();
        },
        onError: () =>
          toast({ title: "Error", description: "Could not create user.", variant: "destructive" }),
      }
    );
  }

  function onActivate(id: number) {
    activateUser.mutate({ id }, { onSuccess: () => { toast({ title: "User activated" }); invalidate(); } });
  }

  function onDeactivate(id: number) {
    deactivateUser.mutate({ id }, { onSuccess: () => { toast({ title: "User deactivated" }); invalidate(); } });
  }

  function onDelete(id: number) {
    if (!confirm("Delete this user?")) return;
    deleteUser.mutate({ id }, { onSuccess: () => { toast({ title: "User deleted" }); invalidate(); } });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Manage Users"
          description="Create, activate, deactivate, and review all university accounts"
          badge={`${(users ?? []).length} Users`}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setCsvOpen(true)} className="rounded-xl">
                <Upload className="h-4 w-4 mr-2" /> Import CSV
              </Button>
              <Button onClick={() => setOpen(true)} className="rounded-xl" data-testid="button-create-user">
                <UserPlus className="h-4 w-4 mr-2" /> Create User
              </Button>
            </div>
          }
        />

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 border-b border-border">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 rounded-xl"
                data-testid="input-search"
              />
            </div>

            <div className="inline-flex rounded-xl border border-border bg-background p-1 self-start">
              {(["all", "student", "lecturer", "admin"] as RoleFilter[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    roleFilter === r
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading users...</div>
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title="No users found"
                description="Try adjusting your search query or role filter."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Name
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Email
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Role
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-muted/30 transition-colors"
                      data-testid={`row-user-${u.id}`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-xs font-bold text-primary">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-foreground">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${roleBadge[u.role]}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : "bg-rose-500/12 text-rose-700 dark:text-rose-300"
                          }`}
                        >
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {u.isActive ? (
                            <button
                              onClick={() => onDeactivate(u.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 cursor-pointer"
                              data-testid={`button-deactivate-${u.id}`}
                            >
                              <UserX className="h-3.5 w-3.5" /> Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => onActivate(u.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 cursor-pointer"
                              data-testid={`button-activate-${u.id}`}
                            >
                              <UserCheck className="h-3.5 w-3.5" /> Activate
                            </button>
                          )}
                          <button
                            onClick={() => onDelete(u.id)}
                            className="rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                            data-testid={`button-delete-${u.id}`}
                            aria-label="Delete user"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Create New User</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Full name" className="rounded-xl" data-testid="input-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="email@bhu.edu.ng" type="email" className="rounded-xl" data-testid="input-create-email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-xl" data-testid="select-role">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="lecturer">Lecturer</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Min. 6 characters" className="rounded-xl" data-testid="input-create-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createUser.isPending} className="rounded-xl" data-testid="button-submit-create">
                  {createUser.isPending ? "Creating..." : "Create User"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <CsvImportDialog
        open={csvOpen}
        onOpenChange={setCsvOpen}
        title="Bulk Import Users (CSV)"
        description="Upload a CSV with columns: name, email, role (admin | lecturer | student), and optional password."
        sampleCsv={"name,email,role,password\nDr. Musa Bello,m.bello@bhu.edu,lecturer,lecturer123\nGrace Okafor,grace@student.bhu.edu,student,student123"}
        onImport={async (rows) => {
          const res = await apiFetch<{ created: number; skipped: number; errors: string[] }>("/users/bulk", {
            method: "POST",
            body: JSON.stringify({ users: rows }),
          });
          toast({
            title: "Bulk import complete",
            description: `Created ${res.created}, skipped ${res.skipped}${res.errors.length ? `, ${res.errors.length} error(s)` : ""}.`,
          });
          invalidate();
        }}
      />
    </AppLayout>
  );
}
