import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Step1Basic({ data, onChange, onNext }) {
  const valid = data.full_name && data.email && data.phone;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">Basic Registration</h2>
        <p className="text-sm text-muted-foreground">Enter your basic details to begin the application process.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Full Name *</Label>
          <Input value={data.full_name || ""} onChange={e => onChange("full_name", e.target.value)} placeholder="Enter your full legal name" className="bg-card border-border" />
        </div>
        <div className="space-y-2">
          <Label>Email Address *</Label>
          <Input type="email" value={data.email || ""} onChange={e => onChange("email", e.target.value)} placeholder="your@email.com" className="bg-card border-border" />
        </div>
        <div className="space-y-2">
          <Label>Phone Number *</Label>
          <Input value={data.phone || ""} onChange={e => onChange("phone", e.target.value)} placeholder="+44 20 1234 5678" className="bg-card border-border" />
        </div>
      </div>
      <Button onClick={onNext} disabled={!valid} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
        Continue <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
}