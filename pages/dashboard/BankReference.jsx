import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";
import { FileText, Plus, Download, X, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import jsPDF from "jspdf";

const statusConfig = {
  requested:    { label: "Requested",    color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  under_review: { label: "Under Review", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  approved:     { label: "Approved",     color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  issued:       { label: "Issued",       color: "bg-green-500/10 text-green-500 border-green-500/20" },
  rejected:     { label: "Rejected",     color: "bg-red-500/10 text-red-500 border-red-500/20" },
};

const refTypeLabels = {
  standard:            "Standard Reference",
  financial_standing:  "Financial Standing",
  account_confirmation:"Account Confirmation",
  character_reference: "Character Reference",
};

function generateReferencePDF(ref, application) {
  const doc = new jsPDF({ format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(8, 18, 35);
  doc.rect(0, 0, pageW, 48, "F");
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1.5);
  doc.line(15, 48, pageW - 15, 48);
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("AUREXIS PRIVATE BANK", pageW / 2, 22, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(180, 180, 180);
  doc.text("Official Bank Reference Letter — Strictly Private & Confidential", pageW / 2, 32, { align: "center" });
  doc.text("SWIFT: AURXGB2LXXX  |  Zurich • Dubai • London", pageW / 2, 40, { align: "center" });

  // Reference number & date
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const issueDate = ref.issued_date ? format(new Date(ref.issued_date), "MMMM dd, yyyy") : format(new Date(), "MMMM dd, yyyy");
  doc.text(`Ref: ${ref.reference_number}`, 15, 58);
  doc.text(`Date: ${issueDate}`, pageW - 15, 58, { align: "right" });

  // Addressed To
  doc.setFontSize(10);
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "normal");
  let y = 70;
  if (ref.addressed_to) {
    doc.text("To Whom It May Concern:", 15, y);
    y += 5;
    doc.setFont("helvetica", "bold");
    doc.text(ref.addressed_to, 15, y);
    y += 10;
  } else {
    doc.text("To Whom It May Concern,", 15, y);
    y += 10;
  }

  // Subject
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`RE: Bank Reference — ${refTypeLabels[ref.reference_type]}`, 15, y);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(15, y + 2, pageW - 15, y + 2);
  y += 10;

  // Body
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);

  const bodyLines = (text) => {
    const lines = doc.splitTextToSize(text, pageW - 30);
    doc.text(lines, 15, y);
    y += lines.length * 5.5 + 5;
  };

  bodyLines(`This letter serves as a formal bank reference for our client, ${ref.client_name}, who holds ${application?.account_type === "corporate" ? "a corporate account" : "a private banking account"} with Aurexis Private Bank.`);

  if (ref.include_account_age) {
    const since = application?.created_date ? format(new Date(application.created_date), "MMMM yyyy") : "2023";
    bodyLines(`${ref.client_name} has been a client of Aurexis Private Bank since ${since} and throughout this period has maintained a satisfactory and professional banking relationship with our institution.`);
  }

  if (ref.include_standing) {
    bodyLines(`Based on our records, we are pleased to confirm that ${ref.client_name} is known to us in good standing. Their account conduct has been satisfactory and we have no adverse information to report.`);
  }

  if (ref.include_balance && application?.balance != null) {
    bodyLines(`We can confirm that the account maintains balances consistent with the client's stated business activities and financial profile.`);
  }

  if (ref.purpose) {
    bodyLines(`This reference is provided for the specific purpose of: ${ref.purpose}.`);
  }

  if (ref.custom_paragraph) {
    bodyLines(ref.custom_paragraph);
  }

  bodyLines(`This reference is issued in good faith based on our dealings with this client and does not constitute a guarantee or warranty of any kind. It is issued in strict confidence and should not be disclosed to any third party without our prior written consent.`);

  y += 5;
  doc.text("Yours faithfully,", 15, y);
  y += 15;

  // Signature
  doc.setDrawColor(180, 180, 180);
  doc.line(15, y, 85, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(ref.signatory_name || "Jonathan H. Carrington III", 15, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text(ref.signatory_title || "Head of Private Banking", 15, y);
  y += 5;
  doc.text("Aurexis Private Bank", 15, y);

  // Footer
  doc.setFillColor(8, 18, 35);
  doc.rect(0, 282, pageW, 15, "F");
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(7);
  doc.text("AUREXIS PRIVATE BANK  |  Strictly Confidential  |  This letter is issued upon client request and for stated purposes only.", pageW / 2, 290, { align: "center" });

  doc.save(`BankReference_${ref.reference_number}.pdf`);
}

const emptyForm = {
  reference_type: "standard", addressed_to: "", purpose: "",
  include_balance: false, include_account_age: true, include_standing: true,
  custom_paragraph: "",
};

export default function BankReference() {
  const [refs, setRefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [application, setApplication] = useState(null);

  const load = async () => {
    const me = await base44.auth.me();
    const [apps, docs] = await Promise.all([
      base44.entities.ClientApplication.filter({ email: me.email }),
      base44.entities.BankReference.filter({ client_email: me.email }, "-created_date"),
    ]);
    if (apps.length > 0) setApplication(apps[0]);
    setRefs(docs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const handleSubmit = async () => {
    if (!form.reference_type || !form.purpose) return;
    setSubmitting(true);
    const me = await base44.auth.me();
    const refNum = "REF-AUR-" + Date.now().toString(36).toUpperCase();
    await base44.entities.BankReference.create({
      ...form,
      client_email: me.email,
      client_name: application?.full_name || me.full_name,
      account_number: application?.account_number || "",
      reference_number: refNum,
      status: "requested",
      signatory_name: "Jonathan H. Carrington III",
      signatory_title: "Head of Private Banking",
    });
    toast.success("Bank reference request submitted!");
    setForm(emptyForm);
    setShowForm(false);
    await load();
    setSubmitting(false);
  };

  // Preview helper
  const previewBody = () => {
    const name = application?.full_name || "the client";
    let body = `This letter serves as a formal bank reference for ${name}...`;
    if (form.include_account_age) body += ` ${name} has been a client of Aurexis Private Bank and has maintained a satisfactory banking relationship.`;
    if (form.include_standing) body += ` We are pleased to confirm they are known to us in good standing.`;
    if (form.purpose) body += ` This reference is for: ${form.purpose}.`;
    return body;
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
          <h1 className="font-heading text-2xl font-bold">Bank Reference Letters</h1>
          <p className="text-sm text-muted-foreground">Official letters confirming your banking relationship and standing</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> Request Letter
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/30 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Request Bank Reference Letter</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}><X className="w-4 h-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Reference Type *</Label>
                  <Select value={form.reference_type} onValueChange={v => set("reference_type", v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(refTypeLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Addressed To (Optional)</Label>
                  <Input value={form.addressed_to} onChange={e => set("addressed_to", e.target.value)} placeholder="Institution or individual name" className="bg-muted border-border" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Purpose *</Label>
                <Textarea value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} placeholder="e.g. Visa application, property purchase, business registration…" className="bg-muted border-border" />
              </div>

              {/* Inclusions */}
              <div className="border border-border rounded-xl p-4 space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Include in Letter</p>
                {[
                  { field: "include_account_age", label: "Account tenure and relationship duration" },
                  { field: "include_standing", label: "Account standing and conduct statement" },
                  { field: "include_balance", label: "General balance confirmation (no specific figures)" },
                ].map(item => (
                  <div key={item.field} className="flex items-center gap-3">
                    <Checkbox
                      id={item.field}
                      checked={form[item.field]}
                      onCheckedChange={v => set(item.field, v)}
                    />
                    <label htmlFor={item.field} className="text-sm text-muted-foreground cursor-pointer">{item.label}</label>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label>Additional Custom Paragraph (Optional)</Label>
                <Textarea value={form.custom_paragraph} onChange={e => set("custom_paragraph", e.target.value)} rows={3} placeholder="Any specific statement you'd like included, subject to bank approval…" className="bg-muted border-border" />
              </div>

              {/* Preview */}
              {form.purpose && (
                <div className="bg-muted/50 border border-border rounded-xl p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Letter Preview</p>
                  <p className="text-xs text-muted-foreground leading-relaxed italic">{previewBody()}</p>
                </div>
              )}

              <Button onClick={handleSubmit} disabled={submitting || !form.purpose} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Submit Request
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* List */}
      {refs.length === 0 && !showForm ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No reference letters requested yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {refs.map(ref => (
            <Card key={ref.id} className="border-border bg-card hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{refTypeLabels[ref.reference_type]}</p>
                      <p className="text-xs text-muted-foreground">{ref.reference_number} • {ref.purpose} • {format(new Date(ref.created_date), "MMM dd, yyyy")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={`${statusConfig[ref.status]?.color} border`}>{statusConfig[ref.status]?.label}</Badge>
                    {(ref.status === "issued" || ref.status === "approved") && (
                      <Button variant="ghost" size="icon" onClick={() => generateReferencePDF(ref, application)} title="Download PDF">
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