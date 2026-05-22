import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Landmark, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig = {
  draft:            { label: "Draft",            color: "bg-muted text-muted-foreground border-border" },
  pending_approval: { label: "Pending Approval", color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  issued:           { label: "Issued",           color: "bg-green-500/10 text-green-500 border-green-500/20" },
  expired:          { label: "Expired",          color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  revoked:          { label: "Revoked",          color: "bg-red-500/10 text-red-500 border-red-500/20" },
};

const assetTypes = {
  cash_deposit: "Cash Deposit", gold_bullion: "Gold Bullion",
  sovereign_bonds: "Sovereign Bonds", equity_portfolio: "Equity Portfolio",
  real_estate: "Real Estate", other: "Other",
};

export default function AdminSKR() {
  const [skrs, setSKRs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");

  const load = async () => {
    const data = await base44.entities.SKRDocument.list("-created_date");
    setSKRs(data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    const updates = { status };
    if (status === "issued") updates.issued_date = new Date().toISOString().split("T")[0];
    await base44.entities.SKRDocument.update(id, updates);
    toast.success(`SKR marked as ${status}`);
    await load();
    if (selected?.id === id) setSelected(p => ({ ...p, status }));
  };

  const saveNotes = async (id) => {
    await base44.entities.SKRDocument.update(id, { admin_notes: notes });
    toast.success("Notes saved");
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const totalFV = skrs.filter(s => s.status === "issued").reduce((a, s) => a + (s.face_value || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">SKR Management</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Total Requests", value: skrs.length },
          { label: "Issued SKRs", value: skrs.filter(s => s.status === "issued").length },
          { label: "Total Face Value (Issued)", value: `$${totalFV.toLocaleString()}` },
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
        {skrs.map(skr => (
          <Card key={skr.id} className="border-border bg-card hover:border-primary/20 transition-colors cursor-pointer" onClick={() => { setSelected(skr); setNotes(skr.admin_notes || ""); }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Landmark className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{skr.client_name} — {assetTypes[skr.asset_type]}</p>
                    <p className="text-xs text-muted-foreground">{skr.client_email} • {skr.skr_number} • Valid until {skr.valid_until}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold">{skr.currency} {skr.face_value?.toLocaleString()}</p>
                  <Badge className={`${statusConfig[skr.status]?.color} border`}>{statusConfig[skr.status]?.label}</Badge>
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
              <DialogHeader className="">
                <DialogTitle className="font-heading">SKR Detail</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-muted-foreground block">SKR Number</span><span className="font-mono text-xs">{selected.skr_number}</span></div>
                  <div><span className="text-muted-foreground block">Client</span><span>{selected.client_name}</span></div>
                  <div><span className="text-muted-foreground block">Asset Type</span><span>{assetTypes[selected.asset_type]}</span></div>
                  <div><span className="text-muted-foreground block">Face Value</span><span className="font-bold text-primary">{selected.currency} {selected.face_value?.toLocaleString()}</span></div>
                  <div><span className="text-muted-foreground block">Valid Until</span><span>{selected.valid_until}</span></div>
                  <div><span className="text-muted-foreground block">Beneficiary</span><span>{selected.beneficiary_name || "—"}</span></div>
                </div>
                {selected.purpose && (
                  <div className="bg-muted rounded-lg p-3">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Purpose</span>
                    <p className="text-xs">{selected.purpose}</p>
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