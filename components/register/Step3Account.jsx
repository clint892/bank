import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, User, Building2 } from "lucide-react";

export default function Step3Account({ data, onChange, onNext, onBack }) {
  const valid = data.account_type && data.preferred_currency && data.expected_monthly_volume;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">Account Setup</h2>
        <p className="text-sm text-muted-foreground">Configure your account preferences.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Account Type *</Label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "personal", label: "Personal", icon: User },
              { value: "corporate", label: "Corporate", icon: Building2 },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => onChange("account_type", opt.value)}
                className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                  data.account_type === opt.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30"
                }`}
              >
                <opt.icon className="w-5 h-5" />
                <span className="font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Preferred Currency *</Label>
          <Select value={data.preferred_currency || ""} onValueChange={v => onChange("preferred_currency", v)}>
            <SelectTrigger className="bg-card border-border"><SelectValue placeholder="Select currency" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
              <SelectItem value="AED">AED - UAE Dirham</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Expected Monthly Volume *</Label>
          <Select value={data.expected_monthly_volume || ""} onValueChange={v => onChange("expected_monthly_volume", v)}>
            <SelectTrigger className="bg-card border-border"><SelectValue placeholder="Select range" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="$10,000 - $50,000">$10,000 - $50,000</SelectItem>
              <SelectItem value="$50,000 - $250,000">$50,000 - $250,000</SelectItem>
              <SelectItem value="$250,000 - $1,000,000">$250,000 - $1,000,000</SelectItem>
              <SelectItem value="$1,000,000+">$1,000,000+</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Button>
        <Button onClick={onNext} disabled={!valid} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          Continue <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}