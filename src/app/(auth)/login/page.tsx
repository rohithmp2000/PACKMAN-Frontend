"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LockIcon,
  SignInIcon,
  StorefrontIcon,
  UserIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginMutation } from "@/hooks/useAuth";
import { extractApiError } from "@/lib/axios";
import { setAuthSession } from "@/lib/auth";
import { loginSchema } from "@/schemas/auth-schema";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const loginMutation = useLoginMutation({
    onSuccess: (data) => {
      if (!data?.token) {
        const msg = "Invalid login response from server.";
        setServerError(msg);
        toast.error(msg);
        return;
      }
      setAuthSession(data.token, data.user);
      toast.success(`Welcome back, ${data.user.fullName}!`);
      router.replace("/order");
    },
    onError: (err) => {
      const msg = extractApiError(err);
      setServerError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ username, password });
    if (!parsed.success) {
      const errs: { username?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "username") errs.username = issue.message;
        if (issue.path[0] === "password") errs.password = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    loginMutation.mutate({
      user: parsed.data.username,
      pass: parsed.data.password,
    });
  };

  const fillDemo = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setFieldErrors({});
    setServerError(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-100 via-slate-50 to-slate-200 p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
            <StorefrontIcon size={28} weight="duotone" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              Packman POS
            </CardTitle>
            <CardDescription className="mt-1">
              Sign in to access the Product Ordering System
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {serverError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                <WarningCircleIcon size={18} className="shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <UserIcon
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-9"
                  autoComplete="username"
                />
              </div>
              {fieldErrors.username && (
                <p className="text-xs text-red-600">{fieldErrors.username}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <LockIcon
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  autoComplete="current-password"
                />
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full gap-2"
              size="lg"
              disabled={loginMutation.isPending}>
              <SignInIcon size={18} weight="bold" />
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-medium text-slate-500">
              Demo Credentials (click to fill):
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => fillDemo("admin", "admin123")}>
                Admin (admin / admin123)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => fillDemo("cashier", "cashier123")}>
                Cashier (cashier / cashier123)
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
