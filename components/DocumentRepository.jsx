import React, { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Lock, BookOpen, TrendingUp, Shield, Globe, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

const DOCUMENTS = [
  {
    category: "Brochures",
    icon: BookOpen,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    items: [
      { title: "Aurexis Private Banking Overview", desc: "A comprehensive introduction to our private banking services, account tiers, and global coverage.", pages: 12, size: "2.4 MB" },
      { title: "Corporate Banking Solutions", desc: "Tailored treasury and corporate account structures for multinational entities.", pages: 8, size: "1.8 MB" },
      { title: "Premium Client Membership Guide", desc: "Exclusive benefits, concierge services, and privileges available to Aurexis premium clients.", pages: 6, size: "1.2 MB" },
    ]
  },
  {
    category: "Offshore Banking Guides",
    icon: Globe,
    color: "text-primary",
    bg: "bg-primary/10",
    items: [
      { title: "Introduction to Offshore Banking", desc: "A clear guide to offshore account structures, regulatory compliance, and tax efficiency strategies.", pages: 24, size: "3.6 MB" },
      { title: "Jurisdiction Comparison Report 2025", desc: "Detailed comparison of offshore banking jurisdictions including Switzerland, BVI, Cayman Islands, and Dubai.", pages: 32, size: "4.2 MB" },
      { title: "SWIFT & International Wire Transfer Guide", desc: "Step-by-step guide to initiating secure cross-border wire transfers with MT103 documentation.", pages: 16, size: "2.1 MB" },
      { title: "AML & KYC Compliance Handbook", desc: "Understanding your obligations under international anti-money laundering and know-your-customer regulations.", pages: 28, size: "3.9 MB" },
    ]
  },
  {
    category: "Investment Strategy Whitepapers",
    icon: TrendingUp,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    items: [
      { title: "Global Macro Outlook Q1 2025", desc: "Our chief investment officer's analysis of global economic trends and asset allocation recommendations.", pages: 20, size: "2.8 MB" },
      { title: "Gold & Precious Metals Allocation Strategy", desc: "Why high-net-worth portfolios benefit from tangible asset diversification and how to execute it.", pages: 18, size: "2.5 MB" },
      { title: "Alternative Assets: Private Equity & Real Estate", desc: "Strategies for deploying capital into illiquid alternative assets for superior long-term returns.", pages: 22, size: "3.1 MB" },
      { title: "Currency Hedging for International Portfolios", desc: "Protecting multi-currency holdings from exchange rate volatility using proven hedging instruments.", pages: 15, size: "2.0 MB" },
    ]
  }
];

export default function DocumentRepository() {
  const [downloading, setDownloading] = useState(null);
  const [requiresAuth, setRequiresAuth] = useState(false);

  const handleDownload = async (doc, categoryTitle) => {
    setDownloading(doc.title);
    try {
      // Generate a PDF brochure/document via LLM
      const content = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate a professional banking document titled "${doc.title}" for Aurexis Private Bank. 
        This is a ${categoryTitle} document. Description: ${doc.desc}
        
        Write a detailed, professional document (~${doc.pages} pages worth of content) that includes:
        - Executive Summary
        - Key sections relevant to the title
        - Professional banking terminology
        - Aurexis Private Bank branding (headquartered in Zurich, offices in Dubai and London, SWIFT: AURXGB2LXXX)
        - Contact: info@aurexisbank.com | +447723501436
        - A disclaimer section at the end
        
        Format it clearly with headers and structured content.`,
      });

      // Create a downloadable text file (PDF-like)
      const blob = new Blob([
        `AUREXIS PRIVATE BANK\n${"=".repeat(60)}\n\n${doc.title}\n${"=".repeat(60)}\n\n${content}\n\n${"=".repeat(60)}\n© ${new Date().getFullYear()} Aurexis Private Bank. All rights reserved.\nSwift: AURXGB2LXXX | info@aurexisbank.com | +447723501436`
      ], { type: "text/plain" });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${doc.title.replace(/[^a-z0-9]/gi, "_")}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`"${doc.title}" downloaded successfully`);
    } catch {
      toast.error("Download failed. Please try again.");
    }
    setDownloading(null);
  };

  return (
    <div className="space-y-10">
      {DOCUMENTS.map((category, ci) => (
        <motion.div
          key={ci}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: ci * 0.1 }}
        >
          {/* Category Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-9 h-9 rounded-lg ${category.bg} flex items-center justify-center`}>
              <category.icon className={`w-5 h-5 ${category.color}`} />
            </div>
            <h3 className="font-heading text-xl font-semibold">{category.category}</h3>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Documents Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {category.items.map((doc, di) => (
              <div
                key={di}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-8 h-8 rounded bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold leading-snug mb-1">{doc.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{doc.pages} pages</span>
                      <span>•</span>
                      <span>{doc.size}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4 flex-1">{doc.desc}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full gap-2 text-xs border-border hover:border-primary/50 hover:text-primary"
                  onClick={() => handleDownload(doc, category.category)}
                  disabled={downloading === doc.title}
                >
                  {downloading === doc.title ? (
                    <>
                      <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Security Notice */}
      <div className="flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4">
        <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground mb-0.5">Secure Document Repository</p>
          <p className="text-xs text-muted-foreground">All documents are generated on-demand and protected. For official signed copies or additional proprietary research, please contact your relationship manager.</p>
        </div>
      </div>
    </div>
  );
}