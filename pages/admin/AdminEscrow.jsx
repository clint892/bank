import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Lock, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig = {
  pending_setup:  { label: "Pending Setup",  color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  funded:         { label: "Funded",          color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  conditions_met: { label: "Conditions Met", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  released:       { label: "Released",        color: "bg-green-500/10 text-green-500 border-green-500/20" },
  disputed:       { label: "Disputed",        color: "bg-red-500/10 text-red-500 border-red-500/20" },
  cancelled:      { label: "Cancelled",       color: "bg-muted text-muted-foreground border-border" },
};

const txTypes = {
  real_estate: "Real Estate", mergers_acquisitions: "M&A",
  trade_finance: "Trade Finance", legal_settlement: "Legal Settlement", other: "Other",
};

export default function AdminEscrow() {
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");

  const load = async () => {
    const data = await base44.entities.EscrowAccount.list("-created_date");
    setEscrows(data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await base44.entities.EscrowAccount.update(id, { status });
    toast.success("Escrow status updated");
    await load();
    if (selected?.id === id) setSelected(p => ({ ...p, status }));
  };

  const saveNotes = async (id) => {
    await base44.entities.EscrowAccount.update(id, { admin_notes: notes });
    toast.success("Notes saved");
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const total = escrows.reduce((s, e) => s + (e.amount || 0), 0);
  const funded = escrows.filter(e => ["funded","conditions_met"].includes(e.status)).reduce((s, e) => s + (e.amount || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Escrow Management</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Total Escrows", value: escrows.length },
          { label: "Total Value", value: `$${total.toLocaleString()}` },
          { label: "Funds in Custody", value: `$${funded.toLocaleString()}` },
        ].map((s, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {escrows.map(e => (
          <Card key={e.id} className="border-border bg-card hover:border-primary/20 transition-colors cursor-pointer" onClick={() => { setSelected(e); setNotes(e.admin_notes || ""); }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{e.counterparty_name} — {txTypes[e.transaction_type]}</p>
                    <p className="text-xs text-muted-foreground">{e.client_email} • {e.escrow_id} • {format(new Date(e.created_date), "MMM dd, yyyy")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold">{e.currency} {e.amount?.toLocaleString()}</p>
                  <Badge className={`${statusConfig[e.status]?.color} border`}>{statusConfig[e.status]?.label}</Badge>
                  <Eye className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-lg bg-card border-border">
          {selected && (
            <>
              <DialogHeader><DialogTitle className="font-heading">Escrow Detail</DialogTitle></DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-muted-foreground block">Escrow ID</span><span className="font-mono text-xs">{selected.escrow_id}</span></div>
                  <div><span className="text-muted-foreground block">Client</span><span>{selected.client_email}</span></div>
                  <div><span className="text-muted-foreground block">Amount</span><span className="font-bold text-primary">{selected.currency} {selected.amount?.toLocaleString()}</span></div>
                  <div><span className="text-muted-foreground block">Type</span><span>{txTypes[selected.transaction_type]}</span></div>
                  <div><span className="text-muted-foreground block">Counterparty</span><span>{selected.counterparty_name}</span></div>
                  <div><span className="text-muted-foreground block">Counterparty Bank</span><span>{selected.counterparty_bank || "—"}</span></div>
                </div>
                {selected.release_conditions && (
                  <div className="bg-muted rounded-lg p-3">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Release Conditions</span>
                    <p className="text-xs leading-relaxed">{selected.release_conditions}</p>
                  </div>
                )}
                <div className="space-y-2">
                  <span className="text-sm font-semibold">Update Status</span>
                  <Select value={selected.status} onValueChange={v => updateStatus(selected.id, v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([v, c]) => <SelectItem key={v} value={v}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-semibold">Admin Notes</span>
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="bg-muted border-border" />
                  <Button size="sm" onClick={() => saveNotes(selected.id)} className="bg-primary text-primary-foreground">Save Notes</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}