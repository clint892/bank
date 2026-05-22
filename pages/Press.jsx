import React, { useState } from "react";
import { motion } from "framer-motion";
import { Newspaper, Calendar, ArrowRight, TrendingUp, Globe, Shield, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const pressReleases = [
  {
    date: "April 10, 2026",
    category: "Corporate",
    tag: "Press Release",
    title: "Aurexis Private Bank Expands Digital Client Portal with Real-Time Portfolio Analytics",
    excerpt: "Aurexis Private Bank today announced the launch of an enhanced digital banking portal featuring real-time portfolio analytics, live FX rates, and integrated asset management tools for private clients.",
    icon: TrendingUp,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    date: "March 22, 2026",
    category: "Global",
    tag: "Announcement",
    title: "Aurexis Opens Representative Office in Singapore to Serve Asia-Pacific Clients",
    excerpt: "Aurexis Private Bank has established a new representative office in Singapore, expanding its footprint across the Asia-Pacific region and providing dedicated relationship management services for regional clients.",
    icon: Globe,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    date: "February 14, 2026",
    category: "Award",
    tag: "Recognition",
    title: "Aurexis Named 'Best Offshore Private Bank 2026' by Global Finance Review",
    excerpt: "For the third consecutive year, Aurexis Private Bank has been recognised by the Global Finance Review as the Best Offshore Private Bank, citing exceptional client service, compliance standards, and digital innovation.",
    icon: Award,
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
  },
  {
    date: "January 30, 2026",
    category: "Compliance",
    tag: "Regulatory",
    title: "Aurexis Achieves ISO 27001 Recertification for Information Security Management",
    excerpt: "Aurexis Private Bank has successfully completed its ISO 27001 recertification audit, reaffirming the bank's commitment to the highest standards of information security and data protection for all clients.",
    icon: Shield,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
  {
    date: "December 5, 2025",
    category: "Corporate",
    tag: "Press Release",
    title: "Aurexis Surpasses $12 Billion in Assets Under Management",
    excerpt: "Aurexis Private Bank reported that assets under management have surpassed $12 billion, reflecting a 34% year-on-year growth driven by new client acquisitions across the Middle East, Europe, and Africa.",
    icon: TrendingUp,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    date: "November 18, 2025",
    category: "Innovation",
    tag: "Technology",
    title: "Aurexis Launches Institutional-Grade Escrow and SKR Issuance Platform",
    excerpt: "The bank has launched a fully digital Safekeeping Receipt (SKR) issuance and escrow management platform, enabling clients to manage complex financial instruments entirely online with full auditability.",
    icon: Award,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
  },
];

const marketCommentary = [
  {
    date: "April 14, 2026",
    author: "Jonathan H. Carrington III",
    role: "Head of Private Banking",
    title: "Q2 2026 Market Outlook: Navigating Rate Uncertainty",
    excerpt: "As central banks globally hold rates steady amid mixed inflation signals, we see selective opportunities in short-duration sovereign bonds, gold, and emerging market equities for private clients seeking portfolio resilience.",
  },
  {
    date: "March 31, 2026",
    author: "Dr. Amara Osei",
    role: "Chief Investment Strategist",
    title: "Gold as a Portfolio Anchor in a Multi-Polar World",
    excerpt: "With continued geopolitical fragmentation and USD reserve currency debates, gold bullion remains a compelling strategic holding. Our analysis suggests 10–15% portfolio allocation for HNWI clients with a 3–5 year horizon.",
  },
  {
    date: "February 28, 2026",
    author: "Sophia van der Berg",
    role: "Head of FX Strategy",
    title: "GBP/USD Dynamics Post UK Budget: Implications for Offshore Sterling Holders",
    excerpt: "Recent UK fiscal developments have created short-term volatility in GBP pairs. We outline the hedging strategies and FX reserve adjustments recommended for clients with significant sterling-denominated holdings.",
  },
];

export default function Press() {
  const [tab, setTab] = useState("press");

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
              <span className="text-primary text-sm font-medium tracking-widest uppercase">Media</span>
              <div className="h-px w-12 bg-primary" />
            </div>
            <Newspaper className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-4">Press & News</h1>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Latest announcements, market commentary, and institutional updates from Aurexis Private Bank.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Tabs */}
      <section className="pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 mb-10 border-b border-border">
            {[{ id: "press", label: "Press Releases" }, { id: "commentary", label: "Market Commentary" }].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-all -mb-px ${
                  tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "press" && (
            <div className="space-y-4">
              {pressReleases.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all group cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{item.tag}</Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {item.date}
                        </span>
                      </div>
                      <h3 className="font-heading text-base font-semibold mb-2 group-hover:text-primary transition-colors">{item.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.excerpt}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1 hidden sm:block" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {tab === "commentary" && (
            <div className="space-y-6">
              {marketCommentary.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all group cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {item.date}
                    </span>
                    <span className="text-border">·</span>
                    <span className="text-xs text-primary font-medium">{item.author}</span>
                    <span className="text-xs text-muted-foreground">— {item.role}</span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2 group-hover:text-primary transition-colors">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.excerpt}</p>
                  <div className="mt-4 flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Read full report <ArrowRight className="w-3 h-3" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Media Contact */}
          <div className="mt-12 bg-card border border-border rounded-2xl p-8 text-center">
            <h3 className="font-heading text-xl font-bold mb-2">Media Enquiries</h3>
            <p className="text-muted-foreground text-sm mb-4">For press interviews, media kits, or editorial enquiries, please contact our communications team.</p>
            <p className="text-sm font-medium">press@aurexisbank.com</p>
            <p className="text-sm text-muted-foreground">+447723501436</p>
          </div>
        </div>
      </section>
    </div>
  );
}