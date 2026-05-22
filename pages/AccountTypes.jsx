import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, User, Building2 } from "lucide-react";

const accounts = [
  {
    icon: User,
    type: "Personal",
    subtitle: "For High-Net-Worth Individuals",
    minDeposit: "$100,000",
    features: [
      "Multi-currency account (USD, EUR, GBP, AED)",
      "International SWIFT wire transfers",
      "Dedicated relationship manager",
      "Premium banking card",
      "Online & mobile banking access",
      "Investment advisory services",
      "Estate planning consultation",
      "24/7 priority support"
    ]
  },
  {
    icon: Building2,
    type: "Corporate",
    subtitle: "For Businesses & Holding Entities",
    minDeposit: "$500,000",
    featured: true,
    features: [
      "Multi-currency corporate account",
      "High-volume SWIFT transfers",
      "Treasury management solutions",
      "Multiple authorized signatories",
      "Trade finance facilities",
      "Corporate card program",
      "Dedicated corporate banking team",
      "Custom reporting & API access"
    ]
  }
];

export default function AccountTypes() {
  return (
    <div>
      <section className="py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">Account Types</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-6">Choose Your Account</h1>
            <p className="text-muted-foreground text-lg">
              Select the account that best suits your financial needs. Both account types include our full suite of 
              offshore banking capabilities.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {accounts.map((acc, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className={`relative bg-card border rounded-2xl p-8 ${
                  acc.featured ? "border-primary/50 ring-1 ring-primary/20" : "border-border"
                }`}
              >
                {acc.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-4 py-1 rounded-full font-medium">
                    Most Popular
                  </div>
                )}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <acc.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold">{acc.type}</h3>
                    <p className="text-xs text-muted-foreground">{acc.subtitle}</p>
                  </div>
                </div>
                <div className="mb-6">
                  <span className="text-sm text-muted-foreground">Minimum Deposit</span>
                  <div className="text-3xl font-heading font-bold text-primary">{acc.minDeposit}</div>
                </div>
                <ul className="space-y-3 mb-8">
                  {acc.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register">
                  <Button className={`w-full gap-2 ${acc.featured ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/80"}`}>
                    Apply Now <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}