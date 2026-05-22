import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  Building2, CreditCard, Globe, Lock, TrendingUp, 
  ArrowRight, FileText, Send, Wallet 
} from "lucide-react";
import CurrencyConverter from "@/components/CurrencyConverter";
import DocumentRepository from "@/components/DocumentRepository";

const services = [
  { icon: Building2, title: "Offshore Account Management", desc: "Multi-currency accounts with global access, designed for seamless international operations and asset protection." },
  { icon: Send, title: "SWIFT Wire Transfers", desc: "Secure international transfers with MT103 confirmation, real-time tracking, and competitive exchange rates." },
  { icon: TrendingUp, title: "Wealth Advisory", desc: "Personalized investment strategies crafted by our team of experienced portfolio managers and analysts." },
  { icon: Lock, title: "Asset Protection", desc: "Sophisticated structures to safeguard your wealth with multi-jurisdictional legal frameworks." },
  { icon: CreditCard, title: "Premium Banking Cards", desc: "Exclusive debit and credit cards with high limits, global acceptance, and concierge benefits." },
  { icon: FileText, title: "Corporate Treasury", desc: "Comprehensive treasury management solutions for multinational corporations and holding entities." },
  { icon: Wallet, title: "Trust & Estate Services", desc: "Establishment and administration of trusts and estate planning for generational wealth transfer." },
  { icon: Globe, title: "Multi-Jurisdiction Banking", desc: "Access to multiple offshore jurisdictions with regulatory-compliant structures tailored to your needs." },
];

export default function Services() {
  return (
    <div>
      <section className="py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">Our Services</span>
            </div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-6">Bespoke Financial Solutions</h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              From personal wealth management to complex corporate structures, we deliver tailored banking 
              solutions that meet the unique requirements of our global clientele.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all duration-300 group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-secondary/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">Tools</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <h2 className="font-heading text-3xl font-bold">Live Currency Estimator</h2>
          </div>
          <CurrencyConverter />
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">Resource Centre</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <h2 className="font-heading text-3xl font-bold mb-3">Document Repository</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm">
              Access our library of brochures, offshore banking guides, and investment whitepapers — available for instant download.
            </p>
          </div>
          <DocumentRepository />
        </div>
      </section>

      <section className="py-24 bg-card/50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-8">Open your account today and access world-class offshore banking services.</p>
          <Link to="/register">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
              Open an Account <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}