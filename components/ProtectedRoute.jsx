import React from "react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import DeviceVerificationGate from "@/components/DeviceVerificationGate";
import TwoFactorGate from "@/components/TwoFactorGate";

export default function ProtectedRoute({ children }) {
  const { isLoadingAuth, isLoadingPublicSettings, isAuthenticated, authError, user } = useAuth();

  if (isLoadingAuth || isLoadingPublicSettings) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || authError?.type === 'auth_required') {
    base44.auth.redirectToLogin(window.location.href);
    return null;
  }

  return (
    <DeviceVerificationGate user={user}>
      <TwoFactorGate user={user}>
        {children}
      </TwoFactorGate>
    </DeviceVerificationGate>
  );
}