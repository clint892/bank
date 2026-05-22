import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, RepeatIcon, PauseCircle, PlayCircle, XCircle, Calendar } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  active: "bg-green-500/10 text-green-500",
  paused: "bg-yellow-500/10 text-yellow-500",
  cancelled: "bg-red-500/10 text-red-500",
  completed: "bg-blue-500/10 text-blue-500",
};

export default function StandingOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    recipient_name: "", recipient_bank: "", recipient_swift: "",
    recipient_iban: "", recipient_country: "", amount: "",
    currency: "USD", reference: "", purpose: "",
    frequency: "monthly", next_execution_date: "", end_date: ""
  });

  const load = async () => {
    const me = await base44.auth.me();
    const data = await base44.entities.StandingOrder.filter({ client_email: me.email }, "-created_date");
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleCreate = async () => {
    if (!form.recipient_name || !form.amount || !form.next_execution_date) return;
    setSubmitting(true);
    const me = await base44.auth.me();
    await base44.entities.StandingOrder.create({
      client_email: me.email,
      ...form,
      amount: parseFloat(form.amount),
      status: "active",
      executions_count: 0,
    });
    toast.success("Standing order created successfully");
    setShowForm(false);
    setForm({ recipient_name: "", recipient_bank: "", recipient_swift: "", recipient_iban: "", recipient_country: "", amount: "", currency: "USD", reference: "", purpose: "", frequency: "monthly", next_execution_date: "", end_date: "" });
    await load();
    setSubmitting(false);
  };

  const updateStatus = async (order, newStatus) => {
    await base44.entities.StandingOrder.update(order.id, { status: newStatus });
    toast.success(`Standing order ${newStatus}`);
    await load();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Standing Orders</h1>
          <p className="text-sm text-muted-foreground">Recurring automatic wire transfers</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Standing Order
        </Button>
      </div>

      {orders.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="p-12 text-center">
            <RepeatIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-muted-foreground">No standing orders set up yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <Card key={order.id} className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <RepeatIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{order.recipient_name}</p>
                      <p className="text-xs text-muted-foreground">{order.recipient_bank} • {order.frequency} • Ref: {order.reference || "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{order.currency} {Number(order.amount).toLocaleString()}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Calendar className="w-3 h-3" />
                        Next: {order.next_execution_date ? format(new Date(order.next_execution_date), "MMM dd, yyyy") : "—"}
                      </div>
                    </div>
                    <Badge className={statusColors[order.status]}>{order.status}</Badge>
                    <div className="flex items-center gap-1">
                      {order.status === "active" && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateStatus(order, "paused")} title="Pause">
                          <PauseCircle className="w-4 h-4 text-yellow-500" />
                        </Button>
                      )}
                      {order.status === "paused" && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateStatus(order, "active")} title="Resume">
                          <PlayCircle className="w-4 h-4 text-green-500" />
                        </Button>
                      )}
                      {order.status !== "cancelled" && order.status !== "completed" && (
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateStatus(order, "cancelled")} title="Cancel">
                          <XCircle className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">New Standing Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2"><Label>Recipient Name *</Label><Input value={form.recipient_name} onChange={e => set("recipient_name", e.target.value)} className="bg-muted border-border" /></div>
              <div className="space-y-1"><Label>Bank Name</Label><Input value={form.recipient_bank} onChange={e => set("recipient_bank", e.target.value)} className="bg-muted border-border" /></div>
              <div className="space-y-1"><Label>SWIFT/BIC</Label><Input value={form.recipient_swift} onChange={e => set("recipient_swift", e.target.value)} className="bg-muted border-border font-mono" /></div>
              <div className="space-y-1"><Label>IBAN</Label><Input value={form.recipient_iban} onChange={e => set("recipient_iban", e.target.value)} className="bg-muted border-border font-mono" /></div>
              <div className="space-y-1"><Label>Country</Label><Input value={form.recipient_country} onChange={e => set("recipient_country", e.target.value)} className="bg-muted border-border" /></div>
              <div className="space-y-1"><Label>Amount *</Label><Input type="number" value={form.amount} onChange={e => set("amount", e.target.value)} className="bg-muted border-border" /></div>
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
                <Label>Frequency</Label>
                <Select value={form.frequency} onValueChange={v => set("frequency", v)}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>First Execution Date *</Label><Input type="date" value={form.next_execution_date} onChange={e => set("next_execution_date", e.target.value)} className="bg-muted border-border" /></div>
              <div className="space-y-1"><Label>End Date (optional)</Label><Input type="date" value={form.end_date} onChange={e => set("end_date", e.target.value)} className="bg-muted border-border" /></div>
              <div className="space-y-1 col-span-2"><Label>Reference</Label><Input value={form.reference} onChange={e => set("reference", e.target.value)} className="bg-muted border-border" /></div>
            </div>
            <Button onClick={handleCreate} disabled={submitting || !form.recipient_name || !form.amount || !form.next_execution_date} className="w-full">
              {submitting ? "Creating…" : "Create Standing Order"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}