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
import { Search, ShieldAlert, CheckCircle2, Clock, Plus, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  open: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  in_review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  closed: "bg-muted text-muted-foreground border-border",
};

const riskColors = {
  medium_high: "bg-orange-500/10 text-orange-500",
  high: "bg-red-500/10 text-red-500",
  very_high: "bg-red-700/10 text-red-700",
};

export default function AdminEDD() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newRec, setNewRec] = useState({
    client_email: "", client_name: "", trigger_reason: "periodic_review", risk_level: "high",
    source_of_wealth_verified: false, beneficial_owner_identified: false,
    enhanced_monitoring: false, visit_conducted: false, senior_approval_required: true,
    review_frequency: "6_months", status: "open"
  });

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.EnhancedDueDiligence.list("-created_date", 200);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = async (id, data) => {
    await base44.entities.EnhancedDueDiligence.update(id, data);
    toast.success("Updated");
    load();
    if (selected?.id === id) setSelected(p => ({ ...p, ...data }));
  };

  const approveEDD = async () => {
    const user = await base44.auth.me();
    await update(selected.id, {
      status: "approved",
      senior_approver: user.full_name || user.email,
      senior_approved_at: new Date().toISOString()
    });
  };

  const createRecord = async () => {
    if (!newRec.client_email || !newRec.client_name) { toast.error("Email and name required"); return; }
    const nextReview = new Date(Date.now() + (newRec.review_frequency === "3_months" ? 90 : newRec.review_frequency === "6_months" ? 180 : 365) * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    await base44.entities.EnhancedDueDiligence.create({ ...newRec, next_review_date: nextReview });
    toast.success("EDD case opened");
    setShowCreate(false);
    setNewRec({ client_email: "", client_name: "", trigger_reason: "periodic_review", risk_level: "high", source_of_wealth_verified: false, beneficial_owner_identified: false, enhanced_monitoring: false, visit_conducted: false, senior_approval_required: true, review_frequency: "6_months", status: "open" });
    load();
  };

  const filtered = records.filter(r => !search || r.client_name?.toLowerCase().includes(search.toLowerCase()) || r.client_email?.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: records.length,
    open: records.filter(r => r.status === "open").length,
    in_review: records.filter(r => r.status === "in_review").length,
    approved: records.filter(r => r.status === "approved").length,
  };

  const checkboxes = [
    { key: "source_of_wealth_verified", label: "Source of Wealth Verified" },
    { key: "beneficial_owner_identified", label: "Beneficial Owner Identified" },
    { key: "enhanced_monitoring", label: "Enhanced Monitoring Active" },
    { key: "visit_conducted", label: "Client Visit Conducted" },
    { key: "senior_approval_required", label: "Senior Approval Required" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Enhanced Due Diligence</h1>
        <Button onClick={() => setShowCreate(true)} className="gap-2"><Plus className="w-4 h-4" /> Open EDD Case</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Cases", value: stats.total, icon: ShieldAlert, color: "text-foreground" },
          { label: "Open", value: stats.open, icon: Clock, color: "text-yellow-500" },
          { label: "In Review", value: stats.in_review, icon: AlertTriangle, color: "text-blue-500" },
          { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "text-green-500" },
        ].map((s, i) => (
          <Card key={i}><CardContent className="p-4 flex items-center gap-3"><s.icon className={`w-5 h-5 ${s.color}`} /><div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></CardContent></Card>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search client..." className="pl-9 bg-card border-border" />
      </div>

      <div className="space-y-3">
        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> :
          filtered.map(r => (
            <Card key={r.id} className="cursor-pointer hover:border-primary/20 transition-colors" onClick={() => { setSelected(r); setNotes(r.admin_notes || ""); }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-medium">{r.client_name}</p>
                    <p className="text-xs text-muted-foreground">{r.client_email} • Trigger: {r.trigger_reason?.replace(/_/g, " ")}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Next Review: {r.next_review_date || "—"} • Approver: {r.senior_approver || "Pending"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${riskColors[r.risk_level]} border-0`}>{r.risk_level?.replace(/_/g, " ")}</Badge>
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
              <DialogHeader><DialogTitle className="font-heading">EDD — {selected.client_name}</DialogTitle></DialogHeader>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Trigger</p><p className="capitalize">{selected.trigger_reason?.replace(/_/g, " ")}</p></div>
                  <div><p className="text-muted-foreground">Risk Level</p><p className="capitalize">{selected.risk_level?.replace(/_/g, " ")}</p></div>
                  <div><p className="text-muted-foreground">Review Frequency</p><p>{selected.review_frequency?.replace(/_/g, " ")}</p></div>
                  <div><p className="text-muted-foreground">Next Review</p><p>{selected.next_review_date || "—"}</p></div>
                  <div><p className="text-muted-foreground">Senior Approver</p><p>{selected.senior_approver || "—"}</p></div>
                  <div><p className="text-muted-foreground">Approved At</p><p>{selected.senior_approved_at ? format(new Date(selected.senior_approved_at), "MMM dd, yyyy HH:mm") : "—"}</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {checkboxes.map(c => (
                    <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={!!selected[c.key]} onChange={e => update(selected.id, { [c.key]: e.target.checked })} />
                      {c.label}
                    </label>
                  ))}
                </div>
                {selected.source_of_wealth_notes && <div className="bg-muted/40 rounded-lg p-3 text-sm"><p className="text-muted-foreground text-xs mb-1">Source of Wealth Notes</p>{selected.source_of_wealth_notes}</div>}
                <div className="flex gap-2">
                  <Select value={selected.status} onValueChange={v => update(selected.id, { status: v })}>
                    <SelectTrigger className="flex-1 bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["open","in_review","approved","rejected","closed"].map(s => <SelectItem key={s} value={s}>{s.replace(/_/g," ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {selected.senior_approval_required && !selected.senior_approver && (
                    <Button onClick={approveEDD} className="gap-2"><CheckCircle2 className="w-4 h-4" /> Senior Approve</Button>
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
          <DialogHeader><DialogTitle className="font-heading">Open EDD Case</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1"><Label>Client Email</Label><Input value={newRec.client_email} onChange={e => setNewRec(p => ({ ...p, client_email: e.target.value }))} className="bg-muted border-border" /></div>
            <div className="space-y-1"><Label>Client Name</Label><Input value={newRec.client_name} onChange={e => setNewRec(p => ({ ...p, client_name: e.target.value }))} className="bg-muted border-border" /></div>
            <div className="space-y-1">
              <Label>Trigger Reason</Label>
              <Select value={newRec.trigger_reason} onValueChange={v => setNewRec(p => ({ ...p, trigger_reason: v }))}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["high_risk_country","pep_status","unusual_activity","large_transaction","adverse_media","periodic_review","other"].map(v => <SelectItem key={v} value={v}>{v.replace(/_/g," ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Risk Level</Label>
              <Select value={newRec.risk_level} onValueChange={v => setNewRec(p => ({ ...p, risk_level: v }))}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="medium_high">Medium-High</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="very_high">Very High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Review Frequency</Label>
              <Select value={newRec.review_frequency} onValueChange={v => setNewRec(p => ({ ...p, review_frequency: v }))}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="3_months">Every 3 Months</SelectItem>
                  <SelectItem value="6_months">Every 6 Months</SelectItem>
                  <SelectItem value="annually">Annually</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {checkboxes.map(c => (
                <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={!!newRec[c.key]} onChange={e => setNewRec(p => ({ ...p, [c.key]: e.target.checked }))} />
                  {c.label}
                </label>
              ))}
            </div>
            <Button onClick={createRecord} className="w-full">Open Case</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}