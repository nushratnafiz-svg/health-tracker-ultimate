import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { Toaster } from "sonner";
import { CountdownBar } from "@/components/CountdownBar";
import { BackgroundTrackerProvider } from "@/lib/background-tracker";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  }
  return (
    <BackgroundTrackerProvider userId={user.id}>
      <AppShell>
        <Outlet />
        <Toaster theme="dark" position="top-right" />
        <CountdownBar />
      </AppShell>
    </BackgroundTrackerProvider>
  );
}