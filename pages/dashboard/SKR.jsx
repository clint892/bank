import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { Landmark, Plus, Download, FileText, Eye, X, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import { format, addDays, addMonths, addYears } from "date-fns";
import jsPDF from "jspdf";

const statusConfig = {
  draft:            { label: "Draft",            color: "bg-muted text-muted-foreground border-border" },
  pending_approval: { label: "Pending Approval", color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  issued:           { label: "Issued",           color: "bg-green-500/10 text-green-500 border-green-500/20" },
  expired:          { label: "Expired",          color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  revoked:          { label: "Revoked",          color: "bg-red-500/10 text-red-500 border-red-500/20" },
};

const assetTypes = {
  cash_deposit:    "Cash Deposit",
  gold_bullion:    "Gold Bullion",
  sovereign_bonds: "Sovereign Bonds",
  equity_portfolio:"Equity Portfolio",
  real_estate:     "Real Estate",
  other:           "Other",
};

const validityMap = {
  "30_days": 30, "90_days": 90, "180_days": 180, "1_year": 365,
};

const emptyForm = {
  asset_type: "", asset_description: "", face_value: "", currency: "USD",
  beneficiary_name: "", beneficiary_bank: "", beneficiary_swift: "",
  purpose: "", validity_period: "1_year",
};

function generateSKRPDF(skr, application) {
  const doc = new jsPDF({ format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // Header background
  doc.setFillColor(8, 18, 35);
  doc.rect(0, 0, pageW, 48, "F");

  // Gold line accent
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1.5);
  doc.line(15, 48, pageW - 15, 48);

  // Bank name
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("AUREXIS PRIVATE BANK", pageW / 2, 22, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(180, 180, 180);
  doc.text("Safekeeping Receipt (SKR) — Strictly Confidential", pageW / 2, 32, { align: "center" });
  doc.text("SWIFT: AURXGB2LXXX  |  Zurich • Dubai • London", pageW / 2, 40, { align: "center" });

  // Title block
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("SAFEKEEPING RECEIPT", pageW / 2, 62, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(`SKR No: ${skr.skr_number}`, pageW / 2, 70, { align: "center" });

  // Section helper
  let y = 82;
  const addSection = (title) => {
    doc.setFillColor(240, 238, 230);
    doc.rect(15, y - 5, pageW - 30, 9, "F");
    doc.setTextColor(80, 60, 10);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(title.toUpperCase(), 18, y + 1);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(9.5);
  };

  const addRow = (label, value) => {
    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "normal");
    doc.text(label, 18, y);
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.text(value || "—", 90, y);
    y += 7;
  };

  addSection("Asset Details");
  addRow("Asset Type:", assetTypes[skr.asset_type] || skr.asset_type);
  addRow("Asset Description:", skr.asset_description || "—");
  addRow("Face Value:", `${skr.currency} ${skr.face_value?.toLocaleString("en-US")}`);
  y += 3;

  addSection("Account Holder");
  addRow("Name:", skr.client_name);
  addRow("Account Number:", skr.account_number || application?.account_number || "—");
  addRow("Bank:", "Aurexis Private Bank");
  addRow("SWIFT Code:", "AURXGB2LXXX");
  y += 3;

  addSection("Beneficiary / Assignee");
  addRow("Beneficiary Name:", skr.beneficiary_name || "—");
  addRow("Beneficiary Bank:", skr.beneficiary_bank || "—");
  addRow("Beneficiary SWIFT:", skr.beneficiary_swift || "—");
  y += 3;

  addSection("Instrument Details");
  addRow("Purpose:", skr.purpose || "—");
  addRow("Validity Period:", skr.validity_period?.replace("_", " ").toUpperCase() || "—");
  addRow("Valid Until:", skr.valid_until || "—");
  addRow("Issue Date:", format(new Date(skr.created_date), "MMMM dd, yyyy"));
  addRow("Status:", skr.status?.toUpperCase() || "—");
  y += 8;

  // Declarations
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.setFont("helvetica", "italic");
  const declaration = "This Safekeeping Receipt confirms that the above-named assets are held in safekeeping by Aurexis Private Bank on behalf of the account holder named herein. This instrument is issued in strict confidence and may only be used for the purposes stated above. It does not constitute a bank guarantee, letter of credit, or any other form of credit instrument unless expressly stated.";
  const lines = doc.splitTextToSize(declaration, pageW - 30);
  doc.text(lines, 15, y);
  y += lines.length * 4.5 + 10;

  // Signature block
  doc.setDrawColor(200, 200, 200);
  doc.line(15, y, 85, y);
  doc.line(pageW / 2 + 5, y, pageW - 15, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text("Jonathan H. Carrington III", 15, y + 5);
  doc.text("Head of Private Banking, Aurexis", 15, y + 10);
  doc.text("Authorised Signatory", pageW / 2 + 5, y + 5);
  doc.text("Aurexis Private Bank", pageW / 2 + 5, y + 10);

  // Footer
  doc.setFillColor(8, 18, 35);
  doc.rect(0, 282, pageW, 15, "F");
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(7);
  doc.text("AUREXIS PRIVATE BANK  |  Confidential  |  This document is digitally referenced and may be verified upon request.", pageW / 2, 290, { align: "center" });

  doc.save(`SKR_${skr.skr_number}.pdf`);
}

export default function SKR() {
  const [skrs, setSKRs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [application, setApplication] = useState(null);

  const load = async () => {
    const me = await base44.auth.me();
    const [apps, docs] = await Promise.all([
      base44.entities.ClientApplication.filter({ email: me.email }),
      base44.entities.SKRDocument.filter({ client_email: me.email }, "-created_date"),
    ]);
    if (apps.length > 0) setApplication(apps[0]);
    setSKRs(docs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const computeValidUntil = (period) => {
    const today = new Date();
    const days = validityMap[period];
    if (days) return format(addDays(today, days), "yyyy-MM-dd");
    return format(addYears(today, 1), "yyyy-MM-dd");
  };

  const handleSubmit = async () => {
    if (!form.asset_type || !form.face_value) return;
    setSubmitting(true);
    const me = await base44.auth.me();
    const skrNum = "SKR-AUR-" + Date.now().toString(36).toUpperCase();
    await base44.entities.SKRDocument.create({
      ...form,
      client_email: me.email,
      client_name: application?.full_name || me.full_name,
      account_number: application?.account_number || "",
      skr_number: skrNum,
      face_value: parseFloat(form.face_value),
      valid_until: computeValidUntil(form.validity_period),
      status: "pending_approval",
    });
    toast.success("SKR request submitted for approval!");
    setForm(emptyForm);
    setShowForm(false);
    await load();
    setSubmitting(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">SKR Issuance</h1>
          <p className="text-sm text-muted-foreground">Safekeeping Receipt — asset-backed banking instruments</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> Request SKR
        </Button>
      </div>

      {/* Explainer */}
      <Card className="border-primary/20 bg-card">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Landmark className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-sm space-y-1">
              <p className="font-semibold">What is an SKR?</p>
              <p className="text-muted-foreground leading-relaxed">A Safekeeping Receipt (SKR) is a bank-issued instrument confirming that specific assets are held in safekeeping on behalf of a client. It can be used as collateral, proof of funds, or for other structured finance transactions. Aurexis issues SKRs backed by verified assets held in our custody.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/30 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Request New SKR</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}><X className="w-4 h-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Asset Type *</Label>
                  <Select value={form.asset_type} onValueChange={v => set("asset_type", v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select asset type" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(assetTypes).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Face Value *</Label>
                  <Input type="number" value={form.face_value} onChange={e => set("face_value", e.target.value)} placeholder="0.00" className="bg-muted border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Currency *</Label>
                  <Select value={form.currency} onValueChange={v => set("currency", v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["USD","EUR","GBP","AED"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Validity Period *</Label>
                  <Select value={form.validity_period} onValueChange={v => set("validity_period", v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30_days">30 Days</SelectItem>
                      <SelectItem value="90_days">90 Days</SelectItem>
                      <SelectItem value="180_days">180 Days</SelectItem>
                      <SelectItem value="1_year">1 Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Asset Description</Label>
                <Textarea value={form.asset_description} onChange={e => set("asset_description", e.target.value)} rows={2} placeholder="Describe the specific asset being placed in safekeeping…" className="bg-muted border-border" />
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">Beneficiary / Assignee (Optional)</p>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2"><Label>Name</Label><Input value={form.beneficiary_name} onChange={e => set("beneficiary_name", e.target.value)} className="bg-muted border-border" /></div>
                  <div className="space-y-2"><Label>Bank</Label><Input value={form.beneficiary_bank} onChange={e => set("beneficiary_bank", e.target.value)} className="bg-muted border-border" /></div>
                  <div className="space-y-2"><Label>SWIFT</Label><Input value={form.beneficiary_swift} onChange={e => set("beneficiary_swift", e.target.value)} className="bg-muted border-border font-mono" /></div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Purpose of SKR *</Label>
                <Textarea value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} placeholder="State the purpose for which this SKR is being requested…" className="bg-muted border-border" />
              </div>
              <Button onClick={handleSubmit} disabled={submitting || !form.asset_type || !form.face_value || !form.purpose} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Landmark className="w-4 h-4" />}
                Submit SKR Request
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* SKR List */}
      {skrs.length === 0 && !showForm ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <Landmark className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No SKR documents issued yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {skrs.map(skr => (
            <Card key={skr.id} className="border-border bg-card hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Landmark className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{assetTypes[skr.asset_type]} — {skr.skr_number}</p>
                      <p className="text-xs text-muted-foreground">Valid until {skr.valid_until} • Issued {format(new Date(skr.created_date), "MMM dd, yyyy")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold">{skr.currency} {skr.face_value?.toLocaleString()}</p>
                    <Badge className={`${statusConfig[skr.status]?.color} border`}>{statusConfig[skr.status]?.label}</Badge>
                    {skr.status === "issued" && (
                      <Button variant="ghost" size="icon" onClick={() => generateSKRPDF(skr, application)} title="Download SKR PDF">
                        <Download className="w-4 h-4 text-primary" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}