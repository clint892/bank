import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, ArrowUpRight, ArrowDownLeft, RefreshCw } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, isWithinInterval } from "date-fns";
import jsPDF from "jspdf";

const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const d = subMonths(new Date(), i);
  return { value: i.toString(), label: format(d, "MMMM yyyy"), date: d };
});

export default function AccountStatement() {
  const [application, setApplication] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("0");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      const [apps, txns, exch] = await Promise.all([
        base44.entities.ClientApplication.filter({ email: me.email }),
        base44.entities.Transaction.filter({ client_email: me.email }),
        base44.entities.CurrencyExchange.filter({ client_email: me.email }),
      ]);
      if (apps.length > 0) setApplication(apps[0]);
      setTransactions(txns);
      setExchanges(exch);
      setLoading(false);
    };
    load();
  }, []);

  const monthDate = MONTHS[parseInt(selectedMonth)]?.date || new Date();
  const periodStart = startOfMonth(monthDate);
  const periodEnd = endOfMonth(monthDate);

  const monthTxns = transactions.filter(tx => {
    try { return isWithinInterval(new Date(tx.created_date), { start: periodStart, end: periodEnd }); }
    catch { return false; }
  });

  const monthExchanges = exchanges.filter(ex => {
    try { return isWithinInterval(new Date(ex.created_date), { start: periodStart, end: periodEnd }); }
    catch { return false; }
  });

  const totalDebits = monthTxns.filter(t => t.sender_name === application?.full_name || t.client_email === application?.email).reduce((s, t) => s + (t.amount || 0), 0);
  const totalCredits = monthTxns.filter(t => t.recipient_name === application?.full_name).reduce((s, t) => s + (t.amount || 0), 0);

  const generatePDF = async () => {
    setGenerating(true);
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pw = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(10, 20, 40);
    doc.rect(0, 0, pw, 40, "F");
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("AUREXIS PRIVATE BANK", 15, 18);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(180, 180, 180);
    doc.text("SWIFT: AURXGB2LXXX  |  One Canada Square, Canary Wharf, London", 15, 26);
    doc.text("Account Statement", 15, 34);

    // Statement details box
    doc.setFillColor(20, 35, 60);
    doc.rect(0, 40, pw, 28, "F");
    doc.setTextColor(220, 220, 220);
    doc.setFontSize(9);
    doc.text(`Client: ${application?.full_name || ""}`, 15, 50);
    doc.text(`Account: ${application?.account_number || "N/A"}`, 15, 57);
    doc.text(`Currency: ${application?.preferred_currency || "USD"}`, 15, 64);
    doc.text(`Period: ${format(periodStart, "dd MMM yyyy")} – ${format(periodEnd, "dd MMM yyyy")}`, pw / 2, 50);
    doc.text(`Balance: ${application?.preferred_currency || "USD"} ${(application?.balance || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`, pw / 2, 57);
    doc.text(`Generated: ${format(new Date(), "dd MMM yyyy HH:mm")}`, pw / 2, 64);

    // Summary
    let y = 80;
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("PERIOD SUMMARY", 15, y); y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Total Outgoing Transfers: ${application?.preferred_currency || "USD"} ${totalDebits.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 15, y); y += 6;
    doc.text(`Total Incoming Transfers: ${application?.preferred_currency || "USD"} ${totalCredits.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 15, y); y += 6;
    doc.text(`FX Transactions: ${monthExchanges.length}`, 15, y); y += 10;

    // Transaction Table
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("TRANSACTIONS", 15, y); y += 6;

    // Table header
    doc.setFillColor(230, 230, 230);
    doc.rect(10, y, pw - 20, 7, "F");
    doc.setFontSize(8);
    doc.setTextColor(40, 40, 40);
    doc.text("Date", 13, y + 5);
    doc.text("Reference", 40, y + 5);
    doc.text("Counterparty", 80, y + 5);
    doc.text("Currency", 140, y + 5);
    doc.text("Amount", 163, y + 5, { align: "right" });
    doc.text("Status", 185, y + 5);
    y += 9;

    doc.setFont("helvetica", "normal");
    if (monthTxns.length === 0) {
      doc.setTextColor(120, 120, 120);
      doc.text("No transactions in this period.", 15, y);
      y += 8;
    } else {
      monthTxns.forEach((tx, i) => {
        if (y > 270) { doc.addPage(); y = 20; }
        if (i % 2 === 0) { doc.setFillColor(248, 248, 248); doc.rect(10, y - 4, pw - 20, 7, "F"); }
        doc.setTextColor(40, 40, 40);
        doc.text(format(new Date(tx.created_date), "dd/MM/yy"), 13, y);
        doc.text((tx.swift_reference || "").substring(0, 14), 40, y);
        const counterparty = tx.sender_name === application?.full_name ? tx.recipient_name : tx.sender_name;
        doc.text((counterparty || "").substring(0, 20), 80, y);
        doc.text(tx.currency || "", 140, y);
        doc.text(Number(tx.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 163, y, { align: "right" });
        doc.setTextColor(tx.status === "completed" ? 0 : tx.status === "pending" ? 180 : 150, tx.status === "completed" ? 150 : 100, 0);
        doc.text(tx.status || "", 185, y);
        doc.setTextColor(40, 40, 40);
        y += 7;
      });
    }

    // Footer
    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text("This statement is generated electronically and is valid without signature. Aurexis Private Bank is regulated under FCA reference 987654.", 15, 287);
      doc.text(`Page ${i} of ${pages}`, pw - 15, 287, { align: "right" });
    }

    doc.save(`Aurexis-Statement-${format(periodStart, "yyyy-MM")}.pdf`);
    setGenerating(false);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Account Statement</h1>
          <p className="text-sm text-muted-foreground">View and download your monthly statements</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-44 bg-card border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map(m => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={generatePDF} disabled={generating} className="gap-2">
            {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download PDF
          </Button>
        </div>
      </div>

      {/* Period Summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Outgoing</p>
            <p className="text-xl font-heading font-bold text-red-400 mt-1">{application?.preferred_currency} {totalDebits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{monthTxns.filter(t => t.sender_name === application?.full_name).length} transfers</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Incoming</p>
            <p className="text-xl font-heading font-bold text-green-400 mt-1">{application?.preferred_currency} {totalCredits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">{monthTxns.filter(t => t.recipient_name === application?.full_name).length} receipts</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">FX Transactions</p>
            <p className="text-xl font-heading font-bold mt-1">{monthExchanges.length}</p>
            <p className="text-xs text-muted-foreground">this period</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction List */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Transactions — {MONTHS[parseInt(selectedMonth)]?.label}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {monthTxns.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No transactions in this period.</p>
          ) : (
            <div className="space-y-2">
              {monthTxns.map(tx => {
                const isDebit = tx.sender_name === application?.full_name || tx.client_email === application?.email;
                return (
                  <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDebit ? "bg-red-500/10" : "bg-green-500/10"}`}>
                        {isDebit ? <ArrowUpRight className="w-4 h-4 text-red-400" /> : <ArrowDownLeft className="w-4 h-4 text-green-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{isDebit ? tx.recipient_name : tx.sender_name}</p>
                        <p className="text-xs text-muted-foreground">{tx.swift_reference} • {format(new Date(tx.created_date), "dd MMM yyyy")}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${isDebit ? "text-red-400" : "text-green-400"}`}>
                        {isDebit ? "-" : "+"}{tx.currency} {Number(tx.amount).toLocaleString()}
                      </p>
                      <Badge variant="secondary" className="text-xs">{tx.status}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}