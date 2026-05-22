import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Shield, Smartphone, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SESSION_KEY = "aurexis_2fa_verified";

export default function TwoFactorGate({ user, children }) {
  const [status, setStatus] = useState("checking"); // checking | not_required | required | verifying | verified
  const [token, setToken] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const checkedEmailRef = useRef(null);

  useEffect(() => {
    if (!user?.email) return;
    // Prevent re-running for the same email across re-renders
    if (checkedEmailRef.current === user.email && status !== "checking") return;
    checkedEmailRef.current = user.email;

    const verified = sessionStorage.getItem(SESSION_KEY);
    if (verified === user.email) {
      setStatus("verified");
      return;
    }
    sessionStorage.removeItem(SESSION_KEY);
    check2FA();
  }, [user?.email]);

  const check2FA = async () => {
    setStatus("checking");
    const res = await base44.functions.invoke("twoFactor", { action: "check" });
    if (res.data?.enabled) {
      setStatus("required");
    } else {
      setStatus("not_required");
    }
  };

  const handleVerify = async (code) => {
    setStatus("verifying");
    setErrorMsg("");
    const res = await base44.functions.invoke("twoFactor", { action: "verify", token: code });
    if (res.data?.success) {
      sessionStorage.setItem(SESSION_KEY, user.email);
      setStatus("verified");
    } else {
      setErrorMsg(res.data?.error || "Invalid code. Please try again.");
      setStatus("required");
    }
  };

  const handleSubmit = () => handleVerify(token);

  if (status === "verified" || status === "not_required") return children;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-primary/10 border-b border-border px-8 py-6 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-heading font-semibold text-foreground">Two-Factor Authentication</h2>
            <p className="text-sm text-muted-foreground mt-1">Enter the code from your authenticator app</p>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-6 space-y-5">
          {(status === "checking" || status === "verifying") && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">
                {status === "checking" ? "Checking security settings…" : "Verifying code…"}
              </p>
            </div>
          )}

          {status === "required" && (
            <>
              <div className="flex items-start gap-3 bg-muted/40 rounded-lg p-4">
                <Smartphone className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Open your authenticator app (Google Authenticator, Authy, etc.) and enter the 6-digit code for <span className="text-foreground font-medium">Aurexis Private Bank</span>.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Authenticator Code</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={token}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, "");
                    setToken(val);
                    if (val.length === 6) setTimeout(() => handleVerify(val), 0);
                  }}
                  className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  autoFocus
                />
                {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}
              </div>

              <Button onClick={handleSubmit} disabled={token.length !== 6} className="w-full h-11">
                Verify & Continue
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Lost access? Enter a backup code instead.
              </p>
            </>
          )}
        </div>

        <div className="px-8 py-4 border-t border-border bg-muted/20 text-center">
          <p className="text-xs text-muted-foreground">Signed in as <span className="text-foreground">{user?.email}</span></p>
        </div>
      </div>
    </div>
  );
}