import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { FileText, Download, Search, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import jsPDF from "jspdf";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500",
  processing: "bg-blue-500/10 text-blue-500",
  completed: "bg-green-500/10 text-green-500",
  flagged: "bg-red-500/10 text-red-500",
};

export default function MT103() {
  const [transactions, setTransactions] = useState([]);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      const [apps, txns] = await Promise.all([
        base44.entities.ClientApplication.filter({ email: me.email }),
        base44.entities.Transaction.filter({ client_email: me.email }, "-created_date"),
      ]);
      if (apps.length > 0) setApplication(apps[0]);
      setTransactions(txns);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = transactions.filter(tx =>
    !search ||
    tx.swift_reference?.toLowerCase().includes(search.toLowerCase()) ||
    tx.recipient_name?.toLowerCase().includes(search.toLowerCase()) ||
    tx.transaction_id?.toLowerCase().includes(search.toLowerCase())
  );

  const generateMT103 = (tx) => {
    setGenerating(tx.id);
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pw = doc.internal.pageSize.getWidth();
    const now = new Date();

    // Header
    doc.setFillColor(10, 20, 40);
    doc.rect(0, 0, pw, 35, "F");
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("AUREXIS PRIVATE BANK", 15, 15);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(180, 180, 180);
    doc.text("MT103 SINGLE CUSTOMER CREDIT TRANSFER — SWIFT CONFIRMATION", 15, 22);
    doc.text(`Generated: ${format(now, "dd MMM yyyy HH:mm")} UTC`, 15, 29);

    let y = 45;
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(9);

    // SWIFT Block header
    doc.setFillColor(240, 240, 240);
    doc.rect(10, y - 4, pw - 20, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.text("SWIFT MESSAGE BLOCK — MT103", 13, y);
    y += 10;

    const fields = [
      [":20:", "Transaction Reference", tx.transaction_id || ""],
      [":23B:", "Bank Operation Code", "CRED"],
      [":32A:", "Value Date / Currency / Amount", `${tx.value_date?.replace(/-/g, "") || format(now, "yyyyMMdd")}/${tx.currency}/${tx.amount?.toFixed(2)}`],
      [":50K:", "Ordering Customer", `${tx.sender_name}\n${application?.account_number || ""}\nAurexis Private Bank, London`],
      [":52A:", "Ordering Institution", `${tx.sender_swift || "AURXGB2LXXX"}\nAurexis Private Bank\nOne Canada Square, London E14 5AB`],
      [":57A:", "Account With Institution", `${tx.recipient_swift || ""}\n${tx.recipient_bank || ""}`],
      [":59:", "Beneficiary", `/${tx.recipient_iban || ""}\n${tx.recipient_name}\n${tx.recipient_country || ""}`],
      [":70:", "Remittance Information", tx.reference || tx.purpose || ""],
      [":71A:", "Details of Charges", "SHA"],
      [":72:", "Sender to Receiver Info", `/AURX/${tx.swift_reference || ""}`],
    ];

    doc.setFont("helvetica", "normal");
    fields.forEach(([tag, label, value]) => {
      if (y > 265) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", "bold");
      doc.setTextColor(10, 60, 120);
      doc.text(tag, 13, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text(label, 35, y);
      doc.setTextColor(30, 30, 30);
      const lines = value.split("\n");
      lines.forEach((line, i) => {
        if (i === 0) doc.text(line, 35, y + 5);
        else { y += 5; doc.text(line, 35, y + 5); }
      });
      y += 12;
    });

    // Status
    y += 4;
    doc.setFillColor(tx.status === "completed" ? 220 : 240, tx.status === "completed" ? 240 : 230, tx.status === "completed" ? 220 : 200);
    doc.rect(10, y - 4, pw - 20, 12, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 40, 40);
    doc.text(`SWIFT Reference: ${tx.swift_reference || "N/A"}`, 13, y + 2);
    doc.text(`Status: ${tx.status?.toUpperCase()}`, pw - 15, y + 2, { align: "right" });
    y += 16;

    // Legal footer
    doc.setFontSize(7);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(140, 140, 140);
    doc.text("This MT103 confirmation is an official record of the above-mentioned SWIFT wire transfer initiated through Aurexis Private Bank.", 13, y);
    doc.text("This document is generated electronically and is valid without wet signature. Reference No: " + tx.swift_reference, 13, y + 5);
    doc.text("Aurexis Private Bank | FCA Regulated | SWIFT: AURXGB2LXXX | One Canada Square, Canary Wharf, London E14 5AB, United Kingdom", 13, y + 10);

    doc.save(`MT103-${tx.swift_reference || tx.transaction_id}.pdf`);
    setGenerating(null);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">MT103 SWIFT Confirmations</h1>
          <p className="text-sm text-muted-foreground">Download official SWIFT wire transfer confirmations</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by reference…" className="pl-9 bg-card border-border" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-muted-foreground">No transactions found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(tx => (
            <Card key={tx.id} className="border-border bg-card hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tx.sender_name} → {tx.recipient_name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{tx.swift_reference} • {tx.transaction_id}</p>
                      <p className="text-xs text-muted-foreground">{tx.created_date ? format(new Date(tx.created_date), "dd MMM yyyy HH:mm") : "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{tx.currency} {Number(tx.amount).toLocaleString()}</p>
                      <Badge className={statusColors[tx.status]}>{tx.status}</Badge>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateMT103(tx)}
                      disabled={generating === tx.id}
                      className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
                    >
                      {generating === tx.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                      MT103
                    </Button>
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