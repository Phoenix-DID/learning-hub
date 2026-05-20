import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useListUsers, useCreateUser, useActivateUser, useDeactivateUser, useDeleteUser, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Trash2, UserCheck, UserX } from "lucide-react";

const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  role: z.enum(["admin", "lecturer", "student"]),
  password: z.string().min(6),
});
type UserForm = z.infer<typeof userSchema>;

const roleBadge: Record<string, string> = {
  admin: "bg-amber-100 text-amber-800",
  lecturer: "bg-blue-100 text-blue-800",
  student: "bg-green-100 text-green-800",
};

export default function AdminUsers() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: users, isLoading } = useListUsers({});
  const createUser = useCreateUser();
  const activateUser = useActivateUser();
  const deactivateUser = useDeactivateUser();
  const deleteUser = useDeleteUser();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const form = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: { email: "", name: "", role: "student", password: "" },
  });

  const filtered = (users ?? []).filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
  }

  function onCreate(data: UserForm) {
    createUser.mutate({ data }, {
      onSuccess: () => { toast({ title: "User created" }); setOpen(false); form.reset(); invalidate(); },
      onError: () => toast({ title: "Error", description: "Could not create user.", variant: "destructive" }),
    });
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Manage Users</h1>
            <p className="text-sm text-muted-foreground mt-1">{(users ?? []).length} total users</p>
          </div>
          <Button onClick={() => setOpen(true)} data-testid="button-create-user">
            <UserPlus className="h-4 w-4 mr-2" /> Create User
          </Button>
        </div>

        <div className="rounded-xl border bg-white shadow-sm">
          <div className="p-4 border-b">
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="max-w-sm"
              data-testid="input-search"
            />
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50" data-testid={`row-user-${u.id}`}>
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roleBadge[u.role]}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${u.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {u.isActive ? (
                            <button onClick={() => onDeactivate(u.id)} className="text-xs text-orange-600 hover:text-orange-800 flex items-center gap-1" data-testid={`button-deactivate-${u.id}`}>
                              <UserX className="h-3.5 w-3.5" /> Deactivate
                            </button>
                          ) : (
                            <button onClick={() => onActivate(u.id)} className="text-xs text-green-600 hover:text-green-800 flex items-center gap-1" data-testid={`button-activate-${u.id}`}>
                              <UserCheck className="h-3.5 w-3.5" /> Activate
                            </button>
                          )}
                          <button onClick={() => onDelete(u.id)} className="text-xs text-red-500 hover:text-red-700" data-testid={`button-delete-${u.id}`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No users found.</div>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New User</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Full name" data-testid="input-name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="email@bhu.edu.ng" type="email" data-testid="input-create-email" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="role" render={({ field }) => (
                <FormItem><FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger data-testid="select-role"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="lecturer">Lecturer</SelectItem>
                      <SelectItem value="student">Student</SelectItem>
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="Min. 6 characters" data-testid="input-create-password" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createUser.isPending} data-testid="button-submit-create">
                  {createUser.isPending ? "Creating..." : "Create User"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
