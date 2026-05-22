import React from "react";
import { Shield } from "lucide-react";

export default function AMLPolicy() {
  return (
    <div className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-primary text-sm tracking-widest uppercase">Legal</span>
        </div>
        <h1 className="font-heading text-4xl font-bold mb-8">Anti-Money Laundering Policy</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p>Aurexis Private Bank maintains a comprehensive Anti-Money Laundering (AML) program designed to prevent the use of our services for money laundering, terrorist financing, or other criminal activities.</p>
          <h2 className="text-foreground font-heading text-xl">1. Customer Due Diligence</h2>
          <p>We conduct thorough due diligence on all prospective and existing clients, including identity verification, source of funds assessment, and ongoing monitoring of account activity.</p>
          <h2 className="text-foreground font-heading text-xl">2. Know Your Customer (KYC)</h2>
          <p>All clients must complete our comprehensive KYC process before account activation. This includes providing valid identification documents, proof of address, and source of funds documentation.</p>
          <h2 className="text-foreground font-heading text-xl">3. Transaction Monitoring</h2>
          <p>We employ sophisticated monitoring systems to detect unusual or suspicious transactions. Any transaction that appears inconsistent with a client's known profile may trigger enhanced review.</p>
          <h2 className="text-foreground font-heading text-xl">4. Suspicious Activity Reporting</h2>
          <p>Our compliance team files Suspicious Activity Reports (SARs) with the relevant authorities when required by law. Staff are trained to identify and report suspicious activities.</p>
          <h2 className="text-foreground font-heading text-xl">5. Record Keeping</h2>
          <p>We maintain all client records, transaction records, and compliance documentation for a minimum of 5 years, as required by international regulations.</p>
          <h2 className="text-foreground font-heading text-xl">6. Politically Exposed Persons (PEPs)</h2>
          <p>Enhanced due diligence procedures are applied to clients identified as Politically Exposed Persons, their family members, and close associates.</p>
          <div className="mt-8 p-4 border border-border rounded-xl bg-card">
            <div className="flex items-start gap-2">
              <Shield className="w-5 h-5 text-primary mt-0.5" />
              <p className="text-xs">This institution operates in accordance with international offshore financial standards and does not provide services in restricted jurisdictions.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}