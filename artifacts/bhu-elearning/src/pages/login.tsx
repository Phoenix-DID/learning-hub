import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import {
  GraduationCap,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  BookOpen,
  Award,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

const demoAccounts = [
  { label: "Admin", email: "admin@bhu.edu", password: "admin123" },
  { label: "Lecturer", email: "dr.smith@bhu.edu", password: "lecturer123" },
  { label: "Student", email: "alice@student.bhu.edu", password: "student123" },
];

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(data: LoginForm) {
    loginMutation.mutate(
      { data },
      {
        onSuccess: (res) => {
          login(res.token, res.user as any);
          const role = res.user.role;
          if (role === "admin") setLocation("/admin");
          else if (role === "lecturer") setLocation("/lecturer");
          else setLocation("/student");
        },
        onError: () => {
          toast({
            title: "Login failed",
            description: "Invalid email or password.",
            variant: "destructive",
          });
        },
      }
    );
  }

  function fillDemo(email: string, password: string) {
    form.setValue("email", email, { shouldValidate: true, shouldDirty: true });
    form.setValue("password", password, { shouldValidate: true, shouldDirty: true });
    onSubmit({ email, password });
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background">
      {/* Left Institutional Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#0c361d] via-[#134c2b] to-[#0a2916] p-10 text-white">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ background: "#34d399" }}
        />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-emerald-200/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to homepage
          </Link>

          <div className="mt-10 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 shadow-lg">
              <GraduationCap className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight" data-testid="text-app-title">
                BHU E-Learning
              </h1>
              <p className="text-xs text-emerald-200/80">Bingham University, Karu</p>
            </div>
          </div>

          <h2 className="mt-10 font-display text-3xl font-extrabold leading-tight tracking-tight">
            Your digital campus, ready whenever you are.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-emerald-100/80 max-w-sm">
            Access course materials, submit assignments, check continuous assessment results, and stay aligned with department announcements.
          </p>
        </div>

        <div className="relative space-y-3">
          {[
            { icon: BookOpen, text: "Structured course materials & syllabi" },
            { icon: Award, text: "Instant results & submission feedback" },
            { icon: ShieldCheck, text: "Role-based access for Students, Staff & Admin" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.text}
                className="flex items-center gap-3 rounded-xl bg-white/[0.08] px-4 py-3 ring-1 ring-white/10"
              >
                <Icon className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="text-xs font-medium text-emerald-50">{item.text}</span>
              </div>
            );
          })}
          <p className="pt-4 text-[11px] text-emerald-200/60">
            Bingham University · Karu, Nasarawa State, Nigeria
          </p>
        </div>
      </div>

      {/* Right Sign-in Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="lg:hidden mb-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to homepage
            </Link>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <GraduationCap className="h-7 w-7 text-amber-300" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground">BHU E-Learning</h1>
            <p className="text-xs text-muted-foreground mt-1">Bingham University, Karu, Nigeria</p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-border bg-card p-7 sm:p-8 shadow-xl shadow-black/5">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary mb-3">
                <Sparkles className="h-3 w-3" /> Portal Authentication
              </span>
              <h2 className="font-display text-2xl font-bold text-foreground">Sign in to your account</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your university credentials to access your dashboard
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="yourname@bhu.edu.ng"
                          type="email"
                          className="h-11 rounded-xl"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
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
                        <div className="relative">
                          <Input
                            placeholder="Enter your password"
                            type={showPassword ? "text" : "password"}
                            className="h-11 rounded-xl pr-10"
                            data-testid="input-password"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl font-semibold shadow-md shadow-primary/20"
                  disabled={loginMutation.isPending}
                  data-testid="button-submit"
                >
                  {loginMutation.isPending ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </Form>

            {/* Quick-Fill Demo Credentials */}
            <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-semibold text-foreground">Quick Demo Access</p>
                <span className="text-[11px] text-muted-foreground">One-click sign in</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => fillDemo(acc.email, acc.password)}
                    className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
              <div className="space-y-1 text-[11px] text-muted-foreground font-mono">
                <p><span className="font-sans font-semibold text-foreground/80">Admin:</span> admin@bhu.edu / admin123</p>
                <p><span className="font-sans font-semibold text-foreground/80">Lecturer:</span> dr.smith@bhu.edu / lecturer123</p>
                <p><span className="font-sans font-semibold text-foreground/80">Student:</span> alice@student.bhu.edu / student123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
