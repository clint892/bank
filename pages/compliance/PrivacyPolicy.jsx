import React from "react";
import { Shield } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px w-12 bg-primary" />
          <span className="text-primary text-sm tracking-widest uppercase">Legal</span>
        </div>
        <h1 className="font-heading text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground">
          <p>At Aurexis Private Bank, protecting your privacy and confidentiality is of utmost importance. This policy outlines how we collect, use, and safeguard your personal information.</p>
          <h2 className="text-foreground font-heading text-xl">1. Information We Collect</h2>
          <p>We collect personal identification information, financial information, documentation for KYC compliance, transaction records, and communication records necessary for the provision of banking services.</p>
          <h2 className="text-foreground font-heading text-xl">2. How We Use Your Information</h2>
          <p>Your information is used to verify your identity, process transactions, comply with legal and regulatory requirements, communicate with you about your account, and improve our services.</p>
          <h2 className="text-foreground font-heading text-xl">3. Data Security</h2>
          <p>We employ industry-leading security measures including encryption, secure data storage, access controls, and regular security audits to protect your information from unauthorized access or disclosure.</p>
          <h2 className="text-foreground font-heading text-xl">4. Data Sharing</h2>
          <p>We do not sell or share your personal information with third parties except as required by law or regulation, or with your explicit consent.</p>
          <h2 className="text-foreground font-heading text-xl">5. Your Rights</h2>
          <p>You have the right to access your personal data, request corrections, and request deletion of your data subject to regulatory retention requirements.</p>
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