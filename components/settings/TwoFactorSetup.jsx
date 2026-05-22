import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, ShieldOff, Copy, CheckCircle2, AlertTriangle, RefreshCw, Smartphone } from "lucide-react";
import { toast } from "sonner";

export default function TwoFactorSetup() {
  const [status, setStatus] = useState("loading"); // loading | disabled | setup | enabled
  const [qrUri, setQrUri] = useState("");
  const [secret, setSecret] = useState("");
  const [token, setToken] = useState("");
  const [backupCodes, setBackupCodes] = useState([]);
  const [disableToken, setDisableToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [showDisable, setShowDisable] = useState(false);

  useEffect(() => { checkStatus(); }, []);

  const checkStatus = async () => {
    const res = await base44.functions.invoke("twoFactor", { action: "check" });
    setStatus(res.data?.enabled ? "enabled" : "disabled");
  };

  const handleSetup = async () => {
    setBusy(true);
    const res = await base44.functions.invoke("twoFactor", { action: "setup" });
    setQrUri(res.data.otpauth_uri);
    setSecret(res.data.secret);
    setStatus("setup");
    setBusy(false);
  };

  const handleEnable = async () => {
    if (token.replace(/\s/g, "").length !== 6) return;
    setBusy(true);
    const res = await base44.functions.invoke("twoFactor", { action: "enable", token });
    if (res.data?.success) {
      setBackupCodes(res.data.backup_codes || []);
      setStatus("enabled");
      toast.success("Two-factor authentication enabled!");
    } else {
      toast.error(res.data?.error || "Invalid code. Please try again.");
    }
    setBusy(false);
  };

  const handleDisable = async () => {
    if (!disableToken) return;
    setBusy(true);
    const res = await base44.functions.invoke("twoFactor", { action: "disable", token: disableToken });
    if (res.data?.success) {
      setStatus("disabled");
      setShowDisable(false);
      setDisableToken("");
      toast.success("Two-factor authentication disabled.");
    } else {
      toast.error(res.data?.error || "Invalid code.");
    }
    setBusy(false);
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    toast.success("Secret key copied!");
  };

  // Generate QR code URL via Google Charts API
  const qrImageUrl = qrUri
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrUri)}`
    : "";

  if (status === "loading") return null;

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4" /> Two-Factor Authentication (2FA)
          </span>
          {status === "enabled" && <Badge className="bg-green-500/10 text-green-500">Active</Badge>}
          {status === "disabled" && <Badge className="bg-muted text-muted-foreground">Inactive</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">

        {/* DISABLED state */}
        {status === "disabled" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Add an extra layer of security to your account. Once enabled, you'll need your authenticator app in addition to your password each time you sign in.
            </p>
            <div className="flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-lg p-4">
              <Smartphone className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm text-muted-foreground">
                Works with <strong className="text-foreground">Google Authenticator</strong>, <strong className="text-foreground">Authy</strong>, <strong className="text-foreground">Microsoft Authenticator</strong>, and any TOTP-compatible app.
              </div>
            </div>
            <Button onClick={handleSetup} disabled={busy} className="gap-2">
              {busy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Enable Two-Factor Authentication
            </Button>
          </div>
        )}

        {/* SETUP state */}
        {status === "setup" && (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium mb-1">Step 1 — Scan this QR code</p>
              <p className="text-xs text-muted-foreground mb-3">Open your authenticator app and scan the QR code below.</p>
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="bg-white p-3 rounded-xl border border-border">
                  <img src={qrImageUrl} alt="2FA QR Code" className="w-[160px] h-[160px]" />
                </div>
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-medium">Or enter this key manually:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-muted rounded-lg px-3 py-2 text-xs font-mono tracking-widest break-all">{secret}</code>
                    <Button size="icon" variant="ghost" onClick={copySecret} className="flex-shrink-0"><Copy className="w-4 h-4" /></Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Account: Aurexis Private Bank<br />Type: Time-based (TOTP)</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Step 2 — Enter the 6-digit code from your app</p>
              <div className="flex gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={token}
                  onChange={e => setToken(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="font-mono text-center tracking-widest text-lg h-12 bg-muted border-border w-40"
                  onKeyDown={e => e.key === "Enter" && handleEnable()}
                />
                <Button onClick={handleEnable} disabled={busy || token.length !== 6} className="gap-2 h-12">
                  {busy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Verify & Activate
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ENABLED state */}
        {status === "enabled" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 bg-green-500/5 border border-green-500/20 rounded-lg p-4">
              <ShieldCheck className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-400">2FA is active on your account</p>
                <p className="text-xs text-muted-foreground mt-1">Every sign-in from a new device will require your authenticator code.</p>
              </div>
            </div>

            {backupCodes.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <p className="text-sm font-medium text-yellow-500">Save your backup codes</p>
                </div>
                <p className="text-xs text-muted-foreground">Store these in a safe place. Each code can only be used once if you lose access to your authenticator.</p>
                <div className="grid grid-cols-2 gap-2 bg-muted rounded-lg p-3">
                  {backupCodes.map((code, i) => (
                    <code key={i} className="text-xs font-mono text-foreground">{code}</code>
                  ))}
                </div>
              </div>
            )}

            {!showDisable ? (
              <Button variant="outline" onClick={() => setShowDisable(true)} className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10">
                <ShieldOff className="w-4 h-4" /> Disable 2FA
              </Button>
            ) : (
              <div className="space-y-3 border border-destructive/30 rounded-lg p-4">
                <p className="text-sm font-medium text-destructive">Disable Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Enter your current authenticator code to confirm.</p>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={disableToken}
                    onChange={e => setDisableToken(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="font-mono text-center tracking-widest text-lg h-10 bg-muted border-border w-36"
                  />
                  <Button variant="destructive" onClick={handleDisable} disabled={busy || disableToken.length !== 6} size="sm" className="h-10">
                    {busy ? <RefreshCw className="w-3 h-3 animate-spin" /> : "Confirm Disable"}
                  </Button>
                  <Button variant="ghost" onClick={() => { setShowDisable(false); setDisableToken(""); }} size="sm" className="h-10">Cancel</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}