"use client";

import { Role } from "@repo/shared";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { PushNotificationBanner } from "@/components/notifications/PushNotificationBanner";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";

export default function ClientLayout({ 
  children, 
  role,
  userEmail,
  avatarUrl,
  onboardingComplete,
}: { 
  children: React.ReactNode;
  role: Role;
  userEmail: string;
  avatarUrl?: string | null;
  onboardingComplete: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (onboardingComplete) return;

    const allowedWorkerRoutes = [
      "/dashboard",
      "/dashboard/profile",
      "/dashboard/profile/edit",
      "/dashboard/profile/bank",
    ];
    const allowedEmployerRoutes = [
      "/employer",
      "/employer/profile",
      "/employer/profile/edit",
    ];
    const allowedRoutes = role === "EMPLOYER" ? allowedEmployerRoutes : allowedWorkerRoutes;
    const isAllowed = allowedRoutes.some((route) =>
      route === allowedRoutes[0] ? pathname === route : pathname.startsWith(route)
    );

    if (!isAllowed) {
      router.replace(role === "EMPLOYER" ? "/employer" : "/dashboard");
    }
  }, [pathname, role, router, onboardingComplete]);

  return (
    <SidebarProvider>
      <AppSidebar
        role={role}
        userEmail={userEmail}
        avatarUrl={avatarUrl || ""}
        onboardingComplete={onboardingComplete}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 bg-white border-b border-black/10 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 justify-between">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 text-black" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="font-semibold text-lg text-black hidden sm:block">
              {role === "EMPLOYER" ? "Employer Portal" : "Worker Dashboard"}
            </div>
            <div className="font-semibold text-lg text-black sm:hidden">
              staffguru
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <NotificationCenter role={role} />
            <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-black/10">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile Avatar"
                  className="w-8 h-8 rounded-full object-cover shrink-0 shadow-sm border border-black/10"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[var(--ng)] text-white font-bold flex items-center justify-center text-sm uppercase shrink-0 shadow-sm shadow-[var(--ng)]/20">
                  {userEmail.substring(0, 2)}
                </div>
              )}
              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-black">{userEmail}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7f5]">
          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <div className="w-full max-w-7xl mx-auto h-full">
              <PushNotificationBanner />
              {!onboardingComplete && (
                <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-bold text-amber-950">Complete your profile</p>
                      <p className="mt-1 text-sm text-amber-800">
                        Finish onboarding to unlock hiring, job offers, and errands.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/onboarding"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--ng)] px-5 text-sm font-bold text-white"
                  >
                    Complete profile <ArrowRight size={16} />
                  </Link>
                </div>
              )}
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
