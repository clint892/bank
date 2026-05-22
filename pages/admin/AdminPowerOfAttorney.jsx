import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, UserCheck, CheckCircle2, Clock, Plus, XCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  pending_review: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  active: "bg-green-500/10 text-green-500 border-green-500/20",
  expired: "bg-muted text-muted-foreground border-border",
  revoked: "bg-red-500/10 text-red-500 border-red-500/20",
  suspended: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

export default function AdminPowerOfAttorney() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newRec, setNewRec] = useState({
    client_email: "", client_name: "", account_number: "", attorney_name: "", attorney_email: "",
    attorney_id_number: "", attorney_nationality: "", poa_type: "limited", scope: "transfers_only",
    custom_scope_notes: "", effective_date: "", expiry_date: "", is_indefinite: false,
    transaction_limit: "", currency_limit: "USD", notarized: false, notary_reference: "", status: "pending_review"
  });

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.PowerOfAttorney.list("-created_date", 200);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = async (id, data) => {
    await base44.entities.PowerOfAttorney.update(id, data);
    toast.success("Updated");
    load();
    if (selected?.id === id) setSelected(p => ({ ...p, ...data }));
  };

  const revoke = async () => {
    await update(selected.id, {
      status: "revoked",
      revoked_at: new Date().toISOString(),
      revocation_reason: "Revoked by administrator"
    });
  };

  const createRecord = async () => {
    if (!newRec.client_email || !newRec.attorney_name || !newRec.effective_date) {
      toast.error("Client email, attorney name and effective date are required");
      return;
    }
    await base44.entities.PowerOfAttorney.create({
      ...newRec,
      transaction_limit: newRec.transaction_limit ? parseFloat(newRec.transaction_limit) : undefined
    });
    toast.success("POA created");
    setShowCreate(false);
    setNewRec({ client_email: "", client_name: "", account_number: "", attorney_name: "", attorney_email: "", attorney_id_number: "", attorney_nationality: "", poa_type: "limited", scope: "transfers_only", custom_scope_notes: "", effective_date: "", expiry_date: "", is_indefinite: false, transaction_limit: "", currency_limit: "USD", notarized: false, notary_reference: "", status: "pending_review" });
    load();
  };

  const filtered = records.filter(r => !search || r.client_name?.toLowerCase().includes(search.toLowerCase()) || r.attorney_name?.toLowerCase().includes(search.toLowerCase()) || r.client_email?.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: records.length,
    active: records.filter(r => r.status === "active").length,
    pending: records.filter(r => r.status === "pending_review").length,
    revoked: records.filter(r => r.status === "revoked" || r.status === "expired").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Power of Attorney</h1>
        <Button onClick={() => setShowCreate(true)} className="gap-2"><Plus className="w-4 h-4" /> New POA</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, icon: UserCheck, color: "text-foreground" },
          { label: "Active", value: stats.active, icon: CheckCircle2, color: "text-green-500" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-500" },
          { label: "Revoked/Expired", value: stats.revoked, icon: XCircle, color: "text-red-500" },
        ].map((s, i) => (
          <Card key={i}><CardContent className="p-4 flex items-center gap-3"><s.icon className={`w-5 h-5 ${s.color}`} /><div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></CardContent></Card>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search client or attorney..." className="pl-9 bg-card border-border" />
      </div>

      <div className="space-y-3">
        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> :
          filtered.map(r => (
            <Card key={r.id} className="cursor-pointer hover:border-primary/20 transition-colors" onClick={() => { setSelected(r); setNotes(r.admin_notes || ""); }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-medium">{r.client_name || r.client_email}</p>
                    <p className="text-xs text-muted-foreground">Attorney: <span className="text-foreground">{r.attorney_name}</span> • {r.poa_type} • {r.scope?.replace(/_/g, " ")}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Effective: {r.effective_date} • {r.is_indefinite ? "No expiry" : `Expires: ${r.expiry_date || "—"}`}
                      {r.transaction_limit ? ` • Limit: ${r.currency_limit} ${Number(r.transaction_limit).toLocaleString()}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.notarized && <Badge className="bg-primary/10 text-primary border-primary/20 border">Notarized</Badge>}
                    <Badge className={`${statusColors[r.status]} border`}>{r.status?.replace(/_/g, " ")}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        }
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={o => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
          {selected && (
            <>
              <DialogHeader><DialogTitle className="font-heading">POA — {selected.client_name || selected.client_email}</DialogTitle></DialogHeader>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Client</p><p>{selected.client_email}</p></div>
                  <div><p className="text-muted-foreground">Account #</p><p className="font-mono">{selected.account_number || "—"}</p></div>
                  <div><p className="text-muted-foreground">Attorney Name</p><p className="font-medium">{selected.attorney_name}</p></div>
                  <div><p className="text-muted-foreground">Attorney Email</p><p>{selected.attorney_email || "—"}</p></div>
                  <div><p className="text-muted-foreground">Attorney ID</p><p className="font-mono">{selected.attorney_id_number || "—"}</p></div>
                  <div><p className="text-muted-foreground">Nationality</p><p>{selected.attorney_nationality || "—"}</p></div>
                  <div><p className="text-muted-foreground">POA Type</p><p className="capitalize">{selected.poa_type}</p></div>
                  <div><p className="text-muted-foreground">Scope</p><p className="capitalize">{selected.scope?.replace(/_/g, " ")}</p></div>
                  <div><p className="text-muted-foreground">Effective Date</p><p>{selected.effective_date}</p></div>
                  <div><p className="text-muted-foreground">Expiry</p><p>{selected.is_indefinite ? "Indefinite" : selected.expiry_date || "—"}</p></div>
                  <div><p className="text-muted-foreground">Transaction Limit</p><p>{selected.transaction_limit ? `${selected.currency_limit} ${Number(selected.transaction_limit).toLocaleString()}` : "No limit"}</p></div>
                  <div><p className="text-muted-foreground">Notarized</p><p>{selected.notarized ? `Yes — ${selected.notary_reference || "ref N/A"}` : "No"}</p></div>
                </div>
                {selected.custom_scope_notes && <div className="bg-muted/40 rounded-lg p-3 text-sm"><p className="text-muted-foreground text-xs mb-1">Custom Scope Notes</p>{selected.custom_scope_notes}</div>}
                {selected.revocation_reason && <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm"><p className="text-red-500 text-xs mb-1">Revocation Reason</p>{selected.revocation_reason}</div>}
                {selected.document_url && <a href={selected.document_url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline block">View POA Document</a>}
                <div className="flex gap-2">
                  <Select value={selected.status} onValueChange={v => update(selected.id, { status: v })}>
                    <SelectTrigger className="flex-1 bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["pending_review","active","expired","revoked","suspended"].map(s => <SelectItem key={s} value={s}>{s.replace(/_/g," ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {selected.status === "active" && (
                    <Button variant="destructive" onClick={revoke} className="gap-2"><XCircle className="w-4 h-4" /> Revoke</Button>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Admin Notes</Label>
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="bg-muted border-border" />
                  <Button size="sm" onClick={() => update(selected.id, { admin_notes: notes })}>Save Notes</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-card border-border">
          <DialogHeader><DialogTitle className="font-heading">New Power of Attorney</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {[
              { label: "Client Email *", key: "client_email" }, { label: "Client Name", key: "client_name" },
              { label: "Account Number", key: "account_number" }, { label: "Attorney Name *", key: "attorney_name" },
              { label: "Attorney Email", key: "attorney_email" }, { label: "Attorney ID Number", key: "attorney_id_number" },
              { label: "Attorney Nationality", key: "attorney_nationality" }, { label: "Notary Reference", key: "notary_reference" },
            ].map(f => (
              <div key={f.key} className="space-y-1">
                <Label>{f.label}</Label>
                <Input value={newRec[f.key]} onChange={e => setNewRec(p => ({ ...p, [f.key]: e.target.value }))} className="bg-muted border-border" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>POA Type</Label>
                <Select value={newRec.poa_type} onValueChange={v => setNewRec(p => ({ ...p, poa_type: v }))}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["general","limited","durable","springing"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Scope</Label>
                <Select value={newRec.scope} onValueChange={v => setNewRec(p => ({ ...p, scope: v }))}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["full_banking","transfers_only","view_only","custom"].map(v => <SelectItem key={v} value={v}>{v.replace(/_/g," ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Effective Date *</Label>
                <Input type="date" value={newRec.effective_date} onChange={e => setNewRec(p => ({ ...p, effective_date: e.target.value }))} className="bg-muted border-border" />
              </div>
              <div className="space-y-1">
                <Label>Expiry Date</Label>
                <Input type="date" value={newRec.expiry_date} disabled={newRec.is_indefinite} onChange={e => setNewRec(p => ({ ...p, expiry_date: e.target.value }))} className="bg-muted border-border" />
              </div>
              <div className="space-y-1">
                <Label>Transaction Limit</Label>
                <Input type="number" value={newRec.transaction_limit} onChange={e => setNewRec(p => ({ ...p, transaction_limit: e.target.value }))} placeholder="0 = no limit" className="bg-muted border-border" />
              </div>
              <div className="space-y-1">
                <Label>Limit Currency</Label>
                <Select value={newRec.currency_limit} onValueChange={v => setNewRec(p => ({ ...p, currency_limit: v }))}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>{["USD","EUR","GBP","AED"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={newRec.is_indefinite} onChange={e => setNewRec(p => ({ ...p, is_indefinite: e.target.checked }))} /> Indefinite</label>
              <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={newRec.notarized} onChange={e => setNewRec(p => ({ ...p, notarized: e.target.checked }))} /> Notarized</label>
            </div>
            {newRec.scope === "custom" && (
              <div className="space-y-1"><Label>Custom Scope Notes</Label><Textarea value={newRec.custom_scope_notes} onChange={e => setNewRec(p => ({ ...p, custom_scope_notes: e.target.value }))} rows={2} className="bg-muted border-border" /></div>
            )}
            <Button onClick={createRecord} className="w-full">Create POA</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}