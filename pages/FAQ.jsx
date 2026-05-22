import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, Shield, Globe, CreditCard, FileText, Lock } from "lucide-react";

const categories = [
  {
    icon: Shield,
    label: "Account Opening",
    color: "text-primary",
    bg: "bg-primary/10",
    faqs: [
      { q: "Who can open an account at Aurexis Private Bank?", a: "Aurexis serves high-net-worth individuals, family offices, and corporations worldwide. Applicants must pass our KYC/AML verification process and meet our minimum balance requirements. We welcome clients from most jurisdictions excluding sanctioned countries." },
      { q: "What is the minimum account balance?", a: "Personal accounts require a minimum opening balance of USD 50,000 or equivalent. Corporate accounts require a minimum of USD 250,000. Premium and Family Office tiers have elevated minimums — speak to a relationship manager for details." },
      { q: "How long does the account opening process take?", a: "Standard applications are reviewed within 5–10 business days. Complex corporate structures or elevated risk profiles may require additional due diligence, extending the process to 3–4 weeks. You will receive status updates throughout." },
      { q: "Can I open a joint account?", a: "Yes. Joint accounts are available for individuals and can be configured with various signatory arrangements (either/or, both required, etc.). Each account holder must complete full KYC verification." },
    ],
  },
  {
    icon: FileText,
    label: "KYC & Compliance",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    faqs: [
      { q: "What documents are required to open an account?", a: "Personal accounts require: a valid government-issued passport or national ID, proof of residential address (utility bill or bank statement within 3 months), proof of source of funds, and a recent selfie. Corporate accounts require additional documents including certificate of incorporation, directors list, and shareholding structure." },
      { q: "What is a PEP and how does it affect my application?", a: "A Politically Exposed Person (PEP) is someone who holds or has held a prominent public position. PEP status does not disqualify you, but your application will undergo enhanced due diligence (EDD), which may extend the review timeline and require additional documentation." },
      { q: "How does Aurexis protect client confidentiality?", a: "Client information is protected under our strict Privacy Policy and offshore banking regulations. We do not share client data with third parties except as required by law or with explicit client consent. All data is encrypted in transit and at rest using bank-grade security." },
      { q: "Will my account be subject to information exchange?", a: "Aurexis operates within the Common Reporting Standard (CRS) and FATCA frameworks. Depending on your country of tax residence, account information may be reported to your local tax authority. We advise all clients to consult a qualified tax advisor." },
    ],
  },
  {
    icon: Globe,
    label: "Transfers & Payments",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    faqs: [
      { q: "What transfer methods does Aurexis support?", a: "We support SWIFT international wire transfers to any bank worldwide, SEPA transfers within Europe, and internal transfers between Aurexis accounts (instant). We also offer FX conversion at competitive institutional rates." },
      { q: "How long do SWIFT transfers take?", a: "Standard SWIFT transfers are processed within 1–3 business days depending on the destination country and correspondent banking relationships. Transfers submitted before 12:00 GMT on a business day are processed same day. Priority processing is available for urgent transfers." },
      { q: "Are there limits on transfer amounts?", a: "There are no hard daily limits for approved clients, though large transfers (above USD 500,000) may require additional verification for compliance purposes. Transaction limits may apply to accounts under review or with restricted status." },
      { q: "What currencies can I send and receive?", a: "Aurexis supports transfers in USD, EUR, GBP, and AED as primary currencies. We can process transfers in most major world currencies through our correspondent banking network. FX conversion is applied at the time of transfer." },
    ],
  },
  {
    icon: CreditCard,
    label: "Asset Management",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    faqs: [
      { q: "What asset classes can I hold through Aurexis Vault?", a: "Our vault facility supports cash deposits, sovereign bonds, equity portfolios, gold bullion, real estate interests, and commodities. Each asset class is managed through our network of custodians and is reflected in your portfolio dashboard." },
      { q: "How is my portfolio valued?", a: "Assets are marked to market daily using institutional pricing feeds. Your dashboard reflects the current estimated USD value of all holdings. Valuations are provided for informational purposes — please consult your relationship manager for formal appraisals." },
      { q: "What is a Safekeeping Receipt (SKR)?", a: "A Safekeeping Receipt is a formal banking instrument that certifies assets are held in custody by Aurexis Private Bank. SKRs can be issued against gold, bonds, or cash deposits and are used in trade finance, project funding, and collateral arrangements." },
      { q: "Can I use my assets as collateral for credit?", a: "Yes. Approved clients can apply for credit facilities secured against vault assets. Loan-to-value ratios and terms depend on the asset class and your account standing. Contact your relationship manager to discuss structured credit options." },
    ],
  },
  {
    icon: Lock,
    label: "Security",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    faqs: [
      { q: "How does Aurexis secure my online account?", a: "We employ multi-layer security including TLS 1.3 encryption, session tokens, and IP-based anomaly detection. Sensitive operations require re-authentication. Our infrastructure is hosted in ISO 27001-certified data centres with 99.9% uptime." },
      { q: "What should I do if I suspect unauthorised access?", a: "Contact our security team immediately via WhatsApp (+447723501436) or email security@aurexisbank.com. We will immediately freeze your account, investigate the incident, and assist in recovery. Always ensure your login credentials are kept strictly confidential." },
      { q: "Does Aurexis offer deposit protection?", a: "As an offshore private bank, Aurexis operates outside of national deposit guarantee schemes such as FSCS (UK) or FDIC (US). However, client funds are held in segregated accounts and never commingled with the bank's own capital." },
    ],
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/30 transition-colors gap-4"
      >
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-4">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-secondary/20 to-background" />
        <div className="absolute top-10 right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm font-medium tracking-widest uppercase">Support</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <HelpCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Everything you need to know about banking with Aurexis. Can't find your answer? Contact your relationship manager.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => setActiveCategory(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                  activeCategory === i
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <cat.icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {categories[activeCategory].faqs.map((faq, i) => (
                <FAQItem key={i} q={faq.q} a={faq.a} />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Contact CTA */}
          <div className="mt-12 text-center bg-card border border-border rounded-2xl p-8">
            <h3 className="font-heading text-xl font-bold mb-2">Still have questions?</h3>
            <p className="text-muted-foreground text-sm mb-4">Our private banking specialists are available 24/7.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a href="https://wa.me/447723501436" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600/10 border border-green-600/30 text-green-400 rounded-lg text-sm font-medium hover:bg-green-600/20 transition-colors">
                WhatsApp Us
              </a>
              <a href="/contact"
                className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 border border-primary/30 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors">
                Contact Page
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}