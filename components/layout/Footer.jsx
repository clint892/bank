import React from "react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-6 h-6 text-primary" />
              <span className="font-heading text-lg font-semibold">Aurexis</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Where Wealth Moves Without Borders. Secure private banking for high-net-worth individuals and corporations.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2">
              {[{l:"About Us",p:"/about"},{l:"Services",p:"/services"},{l:"Account Types",p:"/account-types"},{l:"Careers",p:"/careers"},{l:"Press & News",p:"/press"},{l:"FAQ",p:"/faq"},{l:"Contact",p:"/contact"}].map(i=>(
                <Link key={i.p} to={i.p} className="text-sm text-muted-foreground hover:text-primary transition-colors">{i.l}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">Legal</h4>
            <div className="flex flex-col gap-2">
              {[{l:"AML Policy",p:"/aml-policy"},{l:"KYC Policy",p:"/kyc-policy"},{l:"Privacy Policy",p:"/privacy-policy"},{l:"Terms & Conditions",p:"/terms"}].map(i=>(
                <Link key={i.p} to={i.p} className="text-sm text-muted-foreground hover:text-primary transition-colors">{i.l}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">Contact</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>info@aurexisprivatebank.com</p>
              <p>+447723501436</p>
              <p>Zurich • Dubai • London</p>
            </div>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-6">
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} Aurexis Private Bank. All rights reserved. This institution operates in accordance with international offshore financial standards and does not provide services in restricted jurisdictions.
          </p>
        </div>
      </div>
    </footer>
  );
}