import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format, addMonths } from "date-fns";

const RATES = { 3: 4.25, 6: 4.75, 12: 5.25, 24: 5.75 };

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500",
  active: "bg-green-500/10 text-green-500",
  matured: "bg-blue-500/10 text-blue-500",
  withdrawn: "bg-muted text-muted-foreground",
};

export default function FixedDeposits() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    principal_amount: "", currency: "USD", term_months: "12",
    interest_payment: "at_maturity", auto_renew: false
  });

  const load = async () => {
    const me = await base44.auth.me();
    const data = await base44.entities.FixedDeposit.filter({ client_email: me.email }, "-created_date");
    setDeposits(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const rate = RATES[parseInt(form.term_months)] || 5.25;
  const principal = parseFloat(form.principal_amount) || 0;
  const termMonths = parseInt(form.term_months) || 12;
  const interestEarned = principal * (rate / 100) * (termMonths / 12);
  const maturityValue = principal + interestEarned;

  const handleCreate = async () => {
    if (!form.principal_amount || parseFloat(form.principal_amount) < 10000) {
      toast.error("Minimum deposit is 10,000");
      return;
    }
    setSubmitting(true);
    const me = await base44.auth.me();
    const startDate = new Date().toISOString().split("T")[0];
    const maturityDate = addMonths(new Date(), termMonths).toISOString().split("T")[0];
    const ref = "FD" + Date.now().toString(36).toUpperCase();
    await base44.entities.FixedDeposit.create({
      client_email: me.email,
      deposit_reference: ref,
      principal_amount: principal,
      currency: form.currency,
      interest_rate_pa: rate,
      term_months: termMonths,
      start_date: startDate,
      maturity_date: maturityDate,
      interest_earned: interestEarned,
      maturity_value: maturityValue,
      interest_payment: form.interest_payment,
      auto_renew: form.auto_renew,
      status: "pending",
    });
    toast.success("Fixed deposit application submitted for review");
    setShowForm(false);
    await load();
    setSubmitting(false);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const totalDeposited = deposits.filter(d => d.status === "active").reduce((s, d) => s + (d.principal_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Fixed-Term Deposits</h1>
          <p className="text-sm text-muted-foreground">Earn guaranteed interest on your holdings</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Open Deposit
        </Button>
      </div>

      {/* Rate Showcase */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(RATES).map(([months, rate]) => (
          <Card key={months} className="border-border bg-card text-center">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{months} months</p>
              <p className="text-2xl font-heading font-bold text-primary mt-1">{rate}%</p>
              <p className="text-xs text-muted-foreground">p.a.</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {deposits.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <TrendingUp className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-muted-foreground">No fixed deposits yet. Open one to start earning interest.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {deposits.map(dep => (
            <Card key={dep.id} className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium font-mono">{dep.deposit_reference}</p>
                      <p className="text-xs text-muted-foreground">
                        {dep.term_months} months @ {dep.interest_rate_pa}% p.a. • Matures {dep.maturity_date ? format(new Date(dep.maturity_date), "MMM dd, yyyy") : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{dep.currency} {Number(dep.principal_amount).toLocaleString()}</p>
                      <p className="text-xs text-green-500">+{dep.currency} {Number(dep.interest_earned).toLocaleString(undefined, {minimumFractionDigits: 2})} interest</p>
                    </div>
                    <Badge variant="outline" className={statusColors[dep.status]}>{dep.status}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Open Fixed Deposit</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1">
              <Label>Principal Amount (min. 10,000) *</Label>
              <Input type="number" value={form.principal_amount} onChange={e => set("principal_amount", e.target.value)} placeholder="100,000" className="bg-muted border-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Currency</Label>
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
              <div className="space-y-1">
                <Label>Term</Label>
                <Select value={form.term_months} onValueChange={v => set("term_months", v)}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 months — 4.25%</SelectItem>
                    <SelectItem value="6">6 months — 4.75%</SelectItem>
                    <SelectItem value="12">12 months — 5.25%</SelectItem>
                    <SelectItem value="24">24 months — 5.75%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Interest Payment</Label>
              <Select value={form.interest_payment} onValueChange={v => set("interest_payment", v)}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="at_maturity">At Maturity</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Auto-Renew at Maturity</Label>
              <Switch checked={form.auto_renew} onCheckedChange={v => set("auto_renew", v)} />
            </div>
            {principal > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-medium text-primary">Projected Returns</p>
                <div className="flex justify-between"><span className="text-muted-foreground">Interest rate</span><span>{rate}% p.a.</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Interest earned</span><span className="text-green-400">+{form.currency} {interestEarned.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between font-medium border-t border-border pt-2"><span>Maturity Value</span><span>{form.currency} {maturityValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></div>
              </div>
            )}
            <Button onClick={handleCreate} disabled={submitting || !form.principal_amount} className="w-full">
              {submitting ? "Submitting…" : "Submit Deposit Application"}
            </Button>
            <p className="text-xs text-muted-foreground text-center">Your Relationship Manager will confirm the deposit within 24 hours.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}