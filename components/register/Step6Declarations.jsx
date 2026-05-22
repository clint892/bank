import React from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, ArrowRight, AlertTriangle } from "lucide-react";

export default function Step6Declarations({ data, onChange, onNext, onBack }) {
  const valid = data.aml_declaration && data.terms_accepted;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">Compliance Declarations</h2>
        <p className="text-sm text-muted-foreground">Please review and confirm the following compliance declarations.</p>
      </div>
      <div className="space-y-5">
        <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl">
          <Checkbox
            id="aml"
            checked={data.aml_declaration || false}
            onCheckedChange={v => onChange("aml_declaration", v)}
            className="mt-0.5"
          />
          <label htmlFor="aml" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
            I hereby declare that I am not involved in money laundering, terrorist financing, or any other 
            financial crime. I confirm that all funds are from legitimate sources and I agree to comply with 
            all AML & KYC policies of Aurexis Private Bank.
          </label>
        </div>

        <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl">
          <Checkbox
            id="pep"
            checked={data.is_pep || false}
            onCheckedChange={v => onChange("is_pep", v)}
            className="mt-0.5"
          />
          <label htmlFor="pep" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
            I declare that I am a Politically Exposed Person (PEP), or a close associate or family member of a PEP. 
            <span className="block text-xs text-muted-foreground/70 mt-1">(Check only if applicable — this will not disqualify your application)</span>
          </label>
        </div>

        <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-xl">
          <Checkbox
            id="terms"
            checked={data.terms_accepted || false}
            onCheckedChange={v => onChange("terms_accepted", v)}
            className="mt-0.5"
          />
          <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
            I have read and agree to the <span className="text-primary">Terms & Conditions</span>, <span className="text-primary">Privacy Policy</span>, 
            and <span className="text-primary">AML/KYC Policy</span> of Aurexis Private Bank.
          </label>
        </div>

        <div className="flex items-start gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-primary mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Providing false information may result in immediate account termination and reporting to relevant authorities.
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Button>
        <Button onClick={onNext} disabled={!valid} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          Submit Application <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}