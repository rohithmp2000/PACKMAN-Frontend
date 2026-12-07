"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  PackageIcon,
  ShoppingCartSimpleIcon,
  SquaresFourIcon,
  ReceiptIcon,
  SignOutIcon,
  UserCircleIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { clearAuthSession, getStoredToken, getStoredUser } from "@/lib/auth";
import type { User } from "@/types/auth_types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/order", label: "Order Screen", icon: ShoppingCartSimpleIcon },
  { href: "/categories", label: "Category Master", icon: SquaresFourIcon },
  { href: "/products", label: "Product Master", icon: PackageIcon },
  { href: "/orders", label: "Saved Orders", icon: ReceiptIcon },
] as const;

const emptySubscribe = () => () => {};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const token = isClient ? getStoredToken() : null;
  const user: User | null = isClient && token ? getStoredUser() : null;
  const ready = Boolean(isClient && token);

  useEffect(() => {
    if (isClient && !token) {
      router.replace("/login");
    }
  }, [isClient, token, router]);

  const handleLogout = () => {
    clearAuthSession();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/order"
              className="flex items-center gap-2.5 font-semibold text-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                <StorefrontIcon size={20} weight="duotone" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-bold leading-none">
                  Packman POS
                </div>
                <div className="mt-0.5 text-[11px] font-normal text-slate-500">
                  Product Ordering System
                </div>
              </div>
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}>
                    <Icon size={18} weight={active ? "fill" : "regular"} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 md:flex">
                <UserCircleIcon size={18} className="text-slate-500" />
                <span className="text-xs font-medium text-slate-700">
                  {user.fullName}
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {user.role}
                </Badge>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5">
              <SignOutIcon size={16} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
        {!ready && (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="text-sm font-medium text-slate-500">
              Loading workspace...
            </div>
          </div>
        )}
        <div className={ready ? "contents" : "hidden"} aria-hidden={!ready}>
          {children}
        </div>
      </main>
    </div>
  );
}
