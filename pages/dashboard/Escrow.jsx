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
import {
  Lock, Plus, Eye, Loader2, Clock, CheckCircle2,
  AlertTriangle, Banknote, FileText, X
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig = {
  pending_setup:  { label: "Pending Setup",   color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  funded:         { label: "Funded",           color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  conditions_met: { label: "Conditions Met",  color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  released:       { label: "Released",         color: "bg-green-500/10 text-green-500 border-green-500/20" },
  disputed:       { label: "Disputed",         color: "bg-red-500/10 text-red-500 border-red-500/20" },
  cancelled:      { label: "Cancelled",        color: "bg-muted text-muted-foreground border-border" },
};

const txTypes = {
  real_estate: "Real Estate",
  mergers_acquisitions: "M&A",
  trade_finance: "Trade Finance",
  legal_settlement: "Legal Settlement",
  other: "Other",
};

const emptyForm = {
  counterparty_name: "", counterparty_email: "", counterparty_bank: "",
  counterparty_swift: "", transaction_type: "", amount: "",
  currency: "USD", description: "", release_conditions: "",
};

export default function Escrow() {
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [selected, setSelected] = useState(null);
  const [application, setApplication] = useState(null);

  const load = async () => {
    const me = await base44.auth.me();
    const [apps, escs] = await Promise.all([
      base44.entities.ClientApplication.filter({ email: me.email }),
      base44.entities.EscrowAccount.filter({ client_email: me.email }, "-created_date"),
    ]);
    if (apps.length > 0) setApplication(apps[0]);
    setEscrows(escs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const handleSubmit = async () => {
    if (!form.counterparty_name || !form.amount || !form.transaction_type) return;
    setSubmitting(true);
    const me = await base44.auth.me();
    const eid = "ESC-" + Date.now().toString(36).toUpperCase();
    await base44.entities.EscrowAccount.create({
      ...form,
      client_email: me.email,
      escrow_id: eid,
      amount: parseFloat(form.amount),
      escrow_fee_pct: 0.5,
      status: "pending_setup",
    });
    toast.success("Escrow account request submitted!");
    setForm(emptyForm);
    setShowForm(false);
    await load();
    setSubmitting(false);
  };

  const fee = form.amount ? (parseFloat(form.amount) * 0.005).toFixed(2) : "0.00";

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Escrow Services</h1>
          <p className="text-sm text-muted-foreground">Secure third-party fund holding for complex transactions</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> New Escrow
        </Button>
      </div>

      {/* Info Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Lock, title: "Neutral Third Party", desc: "Aurexis holds funds impartially until all parties' conditions are satisfied." },
          { icon: FileText, title: "Documented Conditions", desc: "Release conditions are clearly defined and legally binding within the escrow agreement." },
          { icon: Banknote, title: "0.5% Service Fee", desc: "Competitive flat-rate fee on escrow value, deducted upon successful release." },
        ].map((c, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <c.icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{c.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* New Escrow Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/30 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Open Escrow Account</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}><X className="w-4 h-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Transaction Type *</Label>
                  <Select value={form.transaction_type} onValueChange={v => set("transaction_type", v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(txTypes).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Escrow Amount *</Label>
                  <Input type="number" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" className="bg-muted border-border" />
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
                  <Label>Service Fee (0.5%)</Label>
                  <Input readOnly value={`${form.currency} ${fee}`} className="bg-muted border-border text-muted-foreground" />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold">Counterparty Details</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Name *</Label><Input value={form.counterparty_name} onChange={e => set("counterparty_name", e.target.value)} className="bg-muted border-border" /></div>
                  <div className="space-y-2"><Label>Email</Label><Input value={form.counterparty_email} onChange={e => set("counterparty_email", e.target.value)} className="bg-muted border-border" /></div>
                  <div className="space-y-2"><Label>Bank</Label><Input value={form.counterparty_bank} onChange={e => set("counterparty_bank", e.target.value)} className="bg-muted border-border" /></div>
                  <div className="space-y-2"><Label>SWIFT/BIC</Label><Input value={form.counterparty_swift} onChange={e => set("counterparty_swift", e.target.value)} className="bg-muted border-border font-mono" /></div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Transaction Description</Label>
                <Textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} placeholder="Brief description of the underlying transaction…" className="bg-muted border-border" />
              </div>
              <div className="space-y-2">
                <Label>Release Conditions *</Label>
                <Textarea value={form.release_conditions} onChange={e => set("release_conditions", e.target.value)} rows={3} placeholder="Specify the exact conditions under which funds will be released…" className="bg-muted border-border" />
              </div>

              <Button onClick={handleSubmit} disabled={submitting || !form.counterparty_name || !form.amount || !form.transaction_type} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                Submit Escrow Request
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Escrow List */}
      {escrows.length === 0 && !showForm ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No escrow accounts yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {escrows.map(e => (
            <Card key={e.id} className="border-border bg-card hover:border-primary/20 transition-colors cursor-pointer" onClick={() => setSelected(e)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{e.counterparty_name}</p>
                      <p className="text-xs text-muted-foreground">{e.escrow_id} • {txTypes[e.transaction_type] || e.transaction_type} • {format(new Date(e.created_date), "MMM dd, yyyy")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold">{e.currency} {e.amount?.toLocaleString()}</p>
                    <Badge variant="outline" className={`${statusConfig[e.status]?.color} border`}>{statusConfig[e.status]?.label}</Badge>
                    <Eye className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-lg bg-card border-border">
          {selected && (
            <>
              <DialogHeader className="">
                <DialogTitle className="font-heading">Escrow Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Escrow ID</span>
                  <span className="font-mono text-xs">{selected.escrow_id}</span>
                </div>
                <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-bold text-primary">{selected.currency} {selected.amount?.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Fee (0.5%)</span><span>{selected.currency} {(selected.amount * 0.005).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Type</span><span>{txTypes[selected.transaction_type]}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Counterparty</span><span>{selected.counterparty_name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="outline" className={`${statusConfig[selected.status]?.color} border`}>{statusConfig[selected.status]?.label}</Badge></div>
                {selected.description && (
                  <div><span className="text-muted-foreground block mb-1">Description</span><p className="text-xs leading-relaxed">{selected.description}</p></div>
                )}
                {selected.release_conditions && (
                  <div className="bg-muted rounded-lg p-3"><span className="text-muted-foreground block mb-1 text-xs font-semibold uppercase tracking-wide">Release Conditions</span><p className="text-xs leading-relaxed">{selected.release_conditions}</p></div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}