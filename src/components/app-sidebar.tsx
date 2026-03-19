"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Target,
  MessageSquarePlus,
  BarChart3,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, segment: "dashboard" },
  { label: "Scenarios", icon: Target, segment: "scenarios" },
  { label: "New Session", icon: MessageSquarePlus, segment: "sessions/new" },
  { label: "Reports", icon: BarChart3, segment: "reports" },
];

function NavLinks({ basePath, pathname }: { basePath: string; pathname: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ label, icon: Icon, segment }) => {
        const href = `${basePath}/${segment}`;
        const isActive = pathname.startsWith(href);
        return (
          <Link
            key={segment}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppSidebar() {
  const params = useParams<{ id: string }>();
  const pathname = usePathname();
  const basePath = `/workspace/${params.id}`;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-border bg-card">
        <div className="flex h-14 items-center px-4">
          <Link href={basePath + "/dashboard"} className="text-lg font-semibold tracking-tight">
            SalesAI
          </Link>
        </div>
        <Separator />
        <div className="flex-1 overflow-y-auto p-3">
          <NavLinks basePath={basePath} pathname={pathname} />
        </div>
        <Separator />
        <div className="p-3">
          <UserButton
            appearance={{
              elements: { userButtonAvatarBox: "h-8 w-8" },
            }}
          />
        </div>
      </aside>

      {/* Mobile header with hamburger */}
      <header className="flex h-14 items-center gap-3 border-b border-border px-4 md:hidden bg-card">
        <Sheet>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="h-8 w-8" />}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation</span>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-3">
            <div className="mb-4 px-3 text-lg font-semibold tracking-tight">
              SalesAI
            </div>
            <NavLinks basePath={basePath} pathname={pathname} />
          </SheetContent>
        </Sheet>
        <span className="text-sm font-semibold">SalesAI</span>
        <div className="ml-auto">
          <UserButton
            appearance={{
              elements: { userButtonAvatarBox: "h-8 w-8" },
            }}
          />
        </div>
      </header>
    </>
  );
}
