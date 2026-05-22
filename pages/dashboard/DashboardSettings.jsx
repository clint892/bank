import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Shield } from "lucide-react";
import { toast } from "sonner";
import TwoFactorSetup from "@/components/settings/TwoFactorSetup";

export default function DashboardSettings() {
  const [user, setUser] = useState(null);
  const [application, setApplication] = useState(null);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      setUser(me);
      const apps = await base44.entities.ClientApplication.filter({ email: me.email });
      if (apps.length > 0) setApplication(apps[0]);
    };
    load();
  }, []);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-heading text-2xl font-bold">Account Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account information</p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="w-4 h-4" /> Personal Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Full Name</Label>
              <p className="text-sm font-medium">{application?.full_name || user?.full_name || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Email</Label>
              <p className="text-sm font-medium">{user?.email || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Phone</Label>
              <p className="text-sm">{application?.phone || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Nationality</Label>
              <p className="text-sm">{application?.nationality || "N/A"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <TwoFactorSetup />

      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4" /> Account Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Account Number</Label>
              <p className="text-sm font-mono">{application?.account_number || "Pending"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Account Type</Label>
              <p className="text-sm capitalize">{application?.account_type || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Currency</Label>
              <p className="text-sm">{application?.preferred_currency || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">SWIFT Code</Label>
              <p className="text-sm font-mono">AURXGB2LXXX</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}