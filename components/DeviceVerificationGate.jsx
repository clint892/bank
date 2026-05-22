import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { getDeviceFingerprint, getDeviceLabel } from "@/lib/deviceFingerprint";
import { Shield, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Wraps protected content. If the current device is unrecognized,
 * shows an OTP email verification screen before rendering children.
 */
export default function DeviceVerificationGate({ user, children }) {
  const [status, setStatus] = useState("checking"); // checking | known | verify | sending | verifying | error
  const [otp, setOtp] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const fingerprint = getDeviceFingerprint();
  const deviceLabel = getDeviceLabel();

  useEffect(() => {
    if (!user) return;
    checkDevice();
  }, [user]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const checkDevice = async () => {
    setStatus("checking");
    const res = await base44.functions.invoke("deviceVerification", {
      action: "check_device",
      device_fingerprint: fingerprint
    });
    if (res.data?.known) {
      setStatus("known");
    } else {
      await sendOtp();
    }
  };

  const sendOtp = async () => {
    setStatus("sending");
    setErrorMsg("");
    const res = await base44.functions.invoke("deviceVerification", {
      action: "send_otp",
      device_fingerprint: fingerprint,
      device_label: deviceLabel
    });
    setStatus("verify");
    setResendCooldown(60);
  };

  const handleVerifyWithCode = async (code) => {
    setStatus("verifying");
    setErrorMsg("");
    const res = await base44.functions.invoke("deviceVerification", {
      action: "verify_otp",
      otp: code,
      device_fingerprint: fingerprint,
      device_label: deviceLabel
    });
    if (res.data?.success) {
      setStatus("known");
    } else {
      setErrorMsg(res.data?.error || "Verification failed. Please try again.");
      setStatus("verify");
    }
  };

  const handleVerify = () => handleVerifyWithCode(otp);

  if (status === "known") return children;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-primary/10 border-b border-border px-8 py-6 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-heading font-semibold text-foreground">New Device Detected</h2>
            <p className="text-sm text-muted-foreground mt-1">
              We don't recognise this browser or device
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          {(status === "checking" || status === "sending") && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">
                {status === "checking" ? "Checking your device…" : "Sending verification code…"}
              </p>
            </div>
          )}

          {(status === "verify" || status === "verifying" || status === "error") && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 bg-muted/40 rounded-lg p-4">
                <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  A 6-digit verification code has been sent to{" "}
                  <span className="text-foreground font-medium">{user?.email}</span>.
                  Enter it below to verify this device.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Verification Code</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, "");
                    setOtp(val);
                    if (val.length === 6) {
                      setTimeout(() => handleVerifyWithCode(val), 0);
                    }
                  }}
                  className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                  onKeyDown={e => e.key === "Enter" && handleVerify()}
                  disabled={status === "verifying"}
                />
                {errorMsg && (
                  <p className="text-sm text-destructive">{errorMsg}</p>
                )}
              </div>

              <Button
                onClick={handleVerify}
                disabled={status === "verifying" || otp.length < 6}
                className="w-full h-11"
              >
                {status === "verifying" ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" /> Verifying…</>
                ) : (
                  "Verify & Continue"
                )}
              </Button>

              <div className="text-center">
                <button
                  onClick={sendOtp}
                  disabled={resendCooldown > 0 || status === "verifying"}
                  className="text-sm text-primary hover:underline disabled:opacity-40 disabled:no-underline"
                >
                  {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Resend code"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-border bg-muted/20 text-center">
          <p className="text-xs text-muted-foreground">
            Once verified, this {deviceLabel} will be remembered.
          </p>
        </div>
      </div>
    </div>
  );
}