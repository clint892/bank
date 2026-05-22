import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function Step2Personal({ data, onChange, onNext, onBack }) {
  const valid = data.date_of_birth && data.nationality && data.country_of_residence && data.residential_address;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">Personal Information</h2>
        <p className="text-sm text-muted-foreground">Provide your personal details for identity verification.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Date of Birth *</Label>
          <Input type="date" value={data.date_of_birth || ""} onChange={e => onChange("date_of_birth", e.target.value)} className="bg-card border-border" />
        </div>
        <div className="space-y-2">
          <Label>Nationality *</Label>
          <Input value={data.nationality || ""} onChange={e => onChange("nationality", e.target.value)} placeholder="e.g. British" className="bg-card border-border" />
        </div>
        <div className="space-y-2">
          <Label>Country of Residence *</Label>
          <Input value={data.country_of_residence || ""} onChange={e => onChange("country_of_residence", e.target.value)} placeholder="e.g. United Kingdom" className="bg-card border-border" />
        </div>
        <div className="space-y-2">
          <Label>Residential Address *</Label>
          <Textarea value={data.residential_address || ""} onChange={e => onChange("residential_address", e.target.value)} placeholder="Full residential address" rows={3} className="bg-card border-border" />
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