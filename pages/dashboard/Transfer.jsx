import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Save, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Transfer() {
  const [application, setApplication] = useState(null);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [form, setForm] = useState({
    recipient_name: "", recipient_bank: "", recipient_swift: "",
    recipient_iban: "", recipient_country: "", amount: "",
    currency: "USD", reference: "", purpose: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [savingBeneficiary, setSavingBeneficiary] = useState(false);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      const apps = await base44.entities.ClientApplication.filter({ email: me.email });
      if (apps.length > 0) setApplication(apps[0]);
      const bens = await base44.entities.Beneficiary.filter({ client_email: me.email });
      setBeneficiaries(bens);
    };
    load();
  }, []);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const selectBeneficiary = (id) => {
    const b = beneficiaries.find(x => x.id === id);
    if (b) {
      setForm(prev => ({
        ...prev,
        recipient_name: b.name,
        recipient_bank: b.bank_name,
        recipient_swift: b.swift_code || "",
        recipient_iban: b.iban || "",
        recipient_country: b.country || "",
      }));
    }
  };

  const handleSaveBeneficiary = async () => {
    setSavingBeneficiary(true);
    const me = await base44.auth.me();
    await base44.entities.Beneficiary.create({
      client_email: me.email,
      name: form.recipient_name,
      bank_name: form.recipient_bank,
      swift_code: form.recipient_swift,
      iban: form.recipient_iban,
      country: form.recipient_country,
    });
    const bens = await base44.entities.Beneficiary.filter({ client_email: me.email });
    setBeneficiaries(bens);
    toast.success("Beneficiary saved!");
    setSavingBeneficiary(false);
  };

  const handleSubmit = async () => {
    if (!form.recipient_name || !form.amount || !form.currency) return;
    setSubmitting(true);
    const txId = "TXN" + Date.now().toString(36).toUpperCase();
    const swiftRef = "AURX" + Math.random().toString(36).slice(2, 10).toUpperCase();
    const me = await base44.auth.me();
    const tx = await base44.entities.Transaction.create({
      client_email: me.email,
      transaction_id: txId,
      swift_reference: swiftRef,
      sender_name: application?.full_name || me.full_name,
      sender_account: application?.account_number || "",
      sender_swift: "AURXGB2LXXX",
      ...form,
      amount: parseFloat(form.amount),
      status: "pending",
      value_date: new Date().toISOString().split("T")[0],
    });
    setSuccess({ ...tx, transaction_id: txId, swift_reference: swiftRef });
    setSubmitting(false);
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <Card className="border-border bg-card">
          <CardContent className="p-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="font-heading text-2xl font-bold mb-2">Transfer Initiated</h2>
            <p className="text-muted-foreground mb-6">Your wire transfer is being processed.</p>
            <div className="bg-muted rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Transaction ID</span><span className="font-mono">{success.transaction_id}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">SWIFT Reference</span><span className="font-mono">{success.swift_reference}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">{form.currency} {parseFloat(form.amount).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="text-yellow-500">Pending</span></div>
            </div>
            <Button onClick={() => { setSuccess(null); setForm({ recipient_name: "", recipient_bank: "", recipient_swift: "", recipient_iban: "", recipient_country: "", amount: "", currency: "USD", reference: "", purpose: "" }); }} className="mt-6 bg-primary text-primary-foreground">
              New Transfer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">SWIFT Wire Transfer</h1>
        <p className="text-sm text-muted-foreground">Initiate an international wire transfer</p>
      </div>

      {/* Sender Info */}
      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base">Sender Information</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Sender Name</Label>
              <p className="text-sm font-medium">{application?.full_name || "Loading..."}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Account Number</Label>
              <p className="text-sm font-mono">{application?.account_number || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Bank</Label>
              <p className="text-sm">Aurexis Private Bank</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">SWIFT Code</Label>
              <p className="text-sm font-mono">AURXGB2LXXX</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Beneficiaries */}
      {beneficiaries.length > 0 && (
        <Card className="border-border bg-card">
          <CardHeader><CardTitle className="text-base">Saved Beneficiaries</CardTitle></CardHeader>
          <CardContent>
            <Select onValueChange={selectBeneficiary}>
              <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select a saved beneficiary" /></SelectTrigger>
              <SelectContent>
                {beneficiaries.map(b => (
                  <SelectItem key={b.id} value={b.id}>{b.name} — {b.bank_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Recipient Details */}
      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base">Recipient Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Recipient Name *</Label><Input value={form.recipient_name} onChange={e => set("recipient_name", e.target.value)} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Bank Name *</Label><Input value={form.recipient_bank} onChange={e => set("recipient_bank", e.target.value)} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>SWIFT/BIC Code</Label><Input value={form.recipient_swift} onChange={e => set("recipient_swift", e.target.value)} className="bg-muted border-border font-mono" /></div>
            <div className="space-y-2"><Label>IBAN / Account Number</Label><Input value={form.recipient_iban} onChange={e => set("recipient_iban", e.target.value)} className="bg-muted border-border font-mono" /></div>
            <div className="space-y-2 sm:col-span-2"><Label>Country</Label><Input value={form.recipient_country} onChange={e => set("recipient_country", e.target.value)} className="bg-muted border-border" /></div>
          </div>
          <Button variant="outline" size="sm" onClick={handleSaveBeneficiary} disabled={savingBeneficiary || !form.recipient_name} className="gap-2">
            <Save className="w-3 h-3" /> Save Beneficiary
          </Button>
        </CardContent>
      </Card>

      {/* Transfer Details */}
      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base">Transfer Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Amount *</Label><Input type="number" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" className="bg-muted border-border" /></div>
            <div className="space-y-2">
              <Label>Currency *</Label>
              <Select value={form.currency} onValueChange={v => set("currency", v)}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="AED">AED</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={e => set("reference", e.target.value)} className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>Purpose</Label><Textarea value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} className="bg-muted border-border" /></div>
        </CardContent>
      </Card>

      <Button onClick={handleSubmit} disabled={submitting || !form.recipient_name || !form.amount} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 h-12 text-base">
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Initiate Wire Transfer
      </Button>
    </div>
  );
}