import React from "react";
import { Shield } from "lucide-react";

export default function KYCPolicy() {
  return (
    <div className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-primary text-sm tracking-widest uppercase">Legal</span>
        </div>
        <h1 className="font-heading text-4xl font-bold mb-8">Know Your Customer Policy</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p>Aurexis Private Bank is committed to establishing and maintaining the highest standards of client identification and verification through our KYC program.</p>
          <h2 className="text-foreground font-heading text-xl">1. Individual Accounts</h2>
          <p>Individual applicants must provide: a valid passport or government-issued ID, proof of residential address (utility bill or bank statement not older than 3 months), a selfie photograph holding their identification document, and documentation confirming the source of funds.</p>
          <h2 className="text-foreground font-heading text-xl">2. Corporate Accounts</h2>
          <p>Corporate applicants must provide: Certificate of Incorporation, list of directors and beneficial owners, shareholding structure documentation, and proof of business activity.</p>
          <h2 className="text-foreground font-heading text-xl">3. Enhanced Due Diligence</h2>
          <p>Additional verification may be required for high-risk clients, including face-to-face verification, additional financial documentation, and third-party verification checks.</p>
          <h2 className="text-foreground font-heading text-xl">4. Ongoing Monitoring</h2>
          <p>Client information is reviewed periodically to ensure accuracy and completeness. Clients are required to notify us of any material changes to their personal or business information.</p>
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