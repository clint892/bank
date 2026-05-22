import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, MapPin, Clock, ChevronDown, Users, Shield, Globe, Award, ArrowRight, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

const openings = [
  {
    title: "Senior Private Banker – Middle East",
    department: "Private Banking",
    location: "Dubai, UAE",
    type: "Full-Time",
    level: "Senior",
    description: "We are seeking an experienced Senior Private Banker to manage and grow a portfolio of UHNWI clients across the GCC region. The ideal candidate will have a minimum of 8 years in private banking with a proven AUM track record.",
    requirements: ["8+ years private banking experience", "Established UHNWI client network in GCC", "CFA or equivalent qualification preferred", "Arabic and English fluency"],
  },
  {
    title: "AML Compliance Officer",
    department: "Compliance",
    location: "London, UK (Hybrid)",
    type: "Full-Time",
    level: "Mid-Senior",
    description: "Aurexis is looking for a qualified AML Compliance Officer to strengthen our financial crime prevention framework. You will conduct transaction monitoring, SAR filing, and client risk assessments.",
    requirements: ["CAMS certification required", "5+ years AML/compliance in banking", "Knowledge of FATF standards and SWIFT monitoring", "Experience with PEP and sanctions screening"],
  },
  {
    title: "Relationship Manager – Africa & Europe",
    department: "Private Banking",
    location: "Zurich, Switzerland",
    type: "Full-Time",
    level: "Mid-Level",
    description: "Join our growing team as a Relationship Manager focused on HNW client acquisition and retention across African and European markets. You will work closely with the Head of Private Banking.",
    requirements: ["5+ years wealth management or private banking", "French or Portuguese language skills advantageous", "Strong knowledge of offshore structuring", "Bachelor's degree in Finance or Economics"],
  },
  {
    title: "Head of Digital Banking & Technology",
    department: "Technology",
    location: "Remote / Zurich",
    type: "Full-Time",
    level: "Executive",
    description: "We are seeking a visionary technology leader to oversee the digital transformation of our client portal and internal systems. You will lead a team of engineers and product managers to build best-in-class banking technology.",
    requirements: ["10+ years in fintech or banking technology", "Track record of delivering secure banking platforms", "Experience with cloud infrastructure and security compliance", "Leadership experience managing cross-functional teams"],
  },
  {
    title: "KYC / Onboarding Analyst",
    department: "Compliance",
    location: "London, UK",
    type: "Full-Time",
    level: "Junior",
    description: "As a KYC Analyst, you will review and process client onboarding documentation, conduct identity verification, and coordinate with relationship managers on application queries.",
    requirements: ["1–3 years KYC/onboarding experience", "Knowledge of CDD and EDD procedures", "Attention to detail and strong written communication", "Financial services degree or equivalent"],
  },
  {
    title: "FX Dealer – Institutional Desk",
    department: "Treasury",
    location: "London, UK",
    type: "Full-Time",
    level: "Mid-Level",
    description: "Aurexis is looking for an FX Dealer to execute client currency transactions, manage liquidity, and support the treasury desk with pricing and hedging strategies.",
    requirements: ["3+ years FX dealing experience", "Bloomberg terminal proficiency", "ACI Dealing Certificate preferred", "Strong quantitative and analytical skills"],
  },
];

const values = [
  { icon: Shield, title: "Integrity First", desc: "We operate with absolute transparency and ethical standards in everything we do." },
  { icon: Globe, title: "Global Mindset", desc: "A diverse team spanning 20+ nationalities, serving clients across 50+ countries." },
  { icon: Award, title: "Excellence Always", desc: "We invest in our people's growth through continuous learning and development." },
  { icon: Users, title: "Collaborative Culture", desc: "Flat hierarchy, open communication, and shared ownership of outcomes." },
];

function JobCard({ job }) {
  const [open, setOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const levelColor = {
    Junior: "bg-green-400/10 text-green-400 border-green-400/20",
    "Mid-Level": "bg-blue-400/10 text-blue-400 border-blue-400/20",
    "Mid-Senior": "bg-purple-400/10 text-purple-400 border-purple-400/20",
    Senior: "bg-orange-400/10 text-orange-400 border-orange-400/20",
    Executive: "bg-primary/10 text-primary border-primary/20",
  };

  const handleApply = async () => {
    if (!form.name || !form.email) return;
    setLoading(true);
    await base44.integrations.Core.SendEmail({
      to: "info@aurexisbank.com",
      subject: `Career Application: ${job.title}`,
      body: `New application for ${job.title}\n\nName: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`,
    });
    setSubmitted(true);
    setLoading(false);
    toast({ title: "Application submitted!", description: "Our HR team will be in touch within 5 business days." });
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-all">
      <button onClick={() => setOpen(!open)} className="w-full p-6 text-left">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-heading text-base font-semibold mb-2">{job.title}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.department}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.type}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`${levelColor[job.level]} border text-xs`}>{job.level}</Badge>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-6 pb-6 border-t border-border/50 pt-4 space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
              <div>
                <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-2">Requirements</p>
                <ul className="space-y-1">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-primary mt-0.5">›</span> {r}
                    </li>
                  ))}
                </ul>
              </div>

              {!applying && !submitted && (
                <Button onClick={() => setApplying(true)} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  Apply Now <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              )}

              {applying && !submitted && (
                <div className="space-y-3 bg-muted/30 rounded-xl p-4">
                  <p className="text-sm font-medium">Quick Application</p>
                  <Input placeholder="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="bg-background" />
                  <Input placeholder="Email Address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="bg-background" />
                  <textarea
                    placeholder="Brief introduction / cover note (optional)"
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    rows={3}
                    className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  <div className="flex gap-2">
                    <Button onClick={handleApply} disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                      {loading ? "Sending..." : <><Send className="w-3.5 h-3.5" /> Submit</>}
                    </Button>
                    <Button variant="outline" onClick={() => setApplying(false)}>Cancel</Button>
                  </div>
                </div>
              )}

              {submitted && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-sm text-green-400">
                  ✓ Application received! We'll review your profile and contact you within 5 business days.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Careers() {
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
              <span className="text-primary text-sm font-medium tracking-widest uppercase">Join Us</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <Briefcase className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-4">Build Your Career at Aurexis</h1>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Join a world-class team of banking professionals. We seek exceptional talent who share our commitment to excellence, integrity, and client service.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 border-y border-border bg-card/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <v.icon className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{v.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-bold mb-1">Open Positions</h2>
            <p className="text-muted-foreground text-sm">{openings.length} positions available across our global offices</p>
          </div>
          <div className="space-y-4">
            {openings.map((job, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <JobCard job={job} />
              </motion.div>
            ))}
          </div>

          {/* Speculative application */}
          <div className="mt-10 bg-card border border-border rounded-2xl p-8 text-center">
            <h3 className="font-heading text-xl font-bold mb-2">Don't See a Suitable Role?</h3>
            <p className="text-muted-foreground text-sm mb-4">Send us your CV speculatively. We're always interested in exceptional talent.</p>
            <a href="mailto:careers@aurexisbank.com"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
              <Send className="w-4 h-4" /> careers@aurexisbank.com
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}