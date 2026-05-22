import React from "react";
import { Shield } from "lucide-react";

export default function Terms() {
  return (
    <div className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-primary text-sm tracking-widest uppercase">Legal</span>
        </div>
        <h1 className="font-heading text-4xl font-bold mb-8">Terms & Conditions</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p>By opening an account with Aurexis Private Bank, you agree to be bound by the following terms and conditions.</p>
          <h2 className="text-foreground font-heading text-xl">1. Account Opening</h2>
          <p>Account opening is subject to successful completion of our KYC and AML verification process. Aurexis Private Bank reserves the right to decline any application without providing a reason.</p>
          <h2 className="text-foreground font-heading text-xl">2. Account Usage</h2>
          <p>Accounts must be used solely for lawful purposes. Any activity that violates applicable laws, regulations, or our internal policies may result in immediate account suspension or closure.</p>
          <h2 className="text-foreground font-heading text-xl">3. Fees and Charges</h2>
          <p>Our fee schedule is provided upon account opening and may be updated periodically. Clients will be notified of any changes in fees at least 30 days in advance.</p>
          <h2 className="text-foreground font-heading text-xl">4. Wire Transfers</h2>
          <p>International wire transfers are processed via the SWIFT network. Processing times may vary depending on intermediary banks and destination country. Aurexis Private Bank is not liable for delays caused by external parties.</p>
          <h2 className="text-foreground font-heading text-xl">5. Confidentiality</h2>
          <p>We maintain strict confidentiality of all client information and transactions, subject only to legal requirements and regulatory obligations.</p>
          <h2 className="text-foreground font-heading text-xl">6. Limitation of Liability</h2>
          <p>Aurexis Private Bank shall not be liable for any losses arising from circumstances beyond our reasonable control, including but not limited to system failures, regulatory changes, or force majeure events.</p>
          <h2 className="text-foreground font-heading text-xl">7. Governing Law</h2>
          <p>These terms are governed by the laws of the jurisdiction in which the account is domiciled.</p>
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