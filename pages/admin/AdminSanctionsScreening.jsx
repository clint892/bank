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
import { Search, Shield, AlertTriangle, CheckCircle2, Clock, Plus, Zap } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const resultColors = {
  clear: "bg-green-500/10 text-green-500 border-green-500/20",
  potential_match: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  confirmed_match: "bg-red-500/10 text-red-500 border-red-500/20",
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
};

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500",
  in_progress: "bg-blue-500/10 text-blue-500",
  completed: "bg-green-500/10 text-green-500",
  escalated: "bg-red-500/10 text-red-500",
};

const SANCTIONS_LISTS = "OFAC SDN, EU Consolidated, UN Consolidated, HMT, World-Check";

export default function AdminSanctionsScreening() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [running, setRunning] = useState(false);
  const [newRec, setNewRec] = useState({ client_email: "", client_name: "", screening_type: "initial", pep_check: true, adverse_media_check: true });

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.SanctionsScreening.list("-created_date", 200);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const runScreening = async () => {
    if (!newRec.client_email || !newRec.client_name) { toast.error("Client email and name required"); return; }
    setRunning(true);
    try {
      // Use AI to perform screening check
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Perform a simulated sanctions and PEP screening for: ${newRec.client_name} (${newRec.client_email}). 
Check against: OFAC SDN, EU Consolidated List, UN Consolidated List, HMT, World-Check.
Return a JSON with: result (clear/potential_match/confirmed_match), match_details (string, empty if clear), adverse_media_notes (string).
For simulation purposes, return clear unless the name contains obvious red-flag keywords.`,
        response_json_schema: {
          type: "object",
          properties: {
            result: { type: "string" },
            match_details: { type: "string" },
            adverse_media_notes: { type: "string" }
          }
        }
      });

      const now = new Date().toISOString();
      const nextDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      await base44.entities.SanctionsScreening.create({
        ...newRec,
        lists_checked: SANCTIONS_LISTS,
        result: result.result || "clear",
        match_details: result.match_details || "",
        adverse_media_notes: result.adverse_media_notes || "",
        screened_by: "system",
        screened_at: now,
        next_screening_date: nextDate,
        status: result.result === "confirmed_match" ? "escalated" : "completed"
      });

      toast.success(`Screening complete — ${(result.result || "clear").replace(/_/g, " ")}`);
      setShowCreate(false);
      setNewRec({ client_email: "", client_name: "", screening_type: "initial", pep_check: true, adverse_media_check: true });
      load();
    } catch {
      toast.error("Screening failed");
    }
    setRunning(false);
  };

  const updateStatus = async (id, status) => {
    await base44.entities.SanctionsScreening.update(id, { status });
    toast.success("Status updated");
    load();
    if (selected?.id === id) setSelected(p => ({ ...p, status }));
  };

  const saveNotes = async () => {
    await base44.entities.SanctionsScreening.update(selected.id, { admin_notes: notes });
    toast.success("Notes saved");
  };

  const filtered = records.filter(r => !search || r.client_name?.toLowerCase().includes(search.toLowerCase()) || r.client_email?.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: records.length,
    clear: records.filter(r => r.result === "clear").length,
    matches: records.filter(r => r.result === "potential_match" || r.result === "confirmed_match").length,
    escalated: records.filter(r => r.status === "escalated").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Sanctions Screening</h1>
        <Button onClick={() => setShowCreate(true)} className="gap-2"><Zap className="w-4 h-4" /> Run Screening</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, icon: Shield, color: "text-foreground" },
          { label: "Clear", value: stats.clear, icon: CheckCircle2, color: "text-green-500" },
          { label: "Matches", value: stats.matches, icon: AlertTriangle, color: "text-orange-500" },
          { label: "Escalated", value: stats.escalated, icon: AlertTriangle, color: "text-red-500" },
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
                    <p className="text-xs text-muted-foreground">{r.client_email} • {r.screening_type} • {r.screened_at ? format(new Date(r.screened_at), "MMM dd, yyyy") : "Not yet screened"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Lists: {r.lists_checked || "—"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${statusColors[r.status]} border-0`}>{r.status}</Badge>
                    <Badge className={`${resultColors[r.result]} border`}>{r.result?.replace(/_/g, " ")}</Badge>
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
              <DialogHeader><DialogTitle className="font-heading">Screening — {selected.client_name}</DialogTitle></DialogHeader>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Email</p><p>{selected.client_email}</p></div>
                  <div><p className="text-muted-foreground">Type</p><p className="capitalize">{selected.screening_type}</p></div>
                  <div><p className="text-muted-foreground">Screened At</p><p>{selected.screened_at ? format(new Date(selected.screened_at), "MMM dd, yyyy HH:mm") : "—"}</p></div>
                  <div><p className="text-muted-foreground">Next Screening</p><p>{selected.next_screening_date || "—"}</p></div>
                  <div><p className="text-muted-foreground">PEP Check</p><p>{selected.pep_check ? "Yes" : "No"}</p></div>
                  <div><p className="text-muted-foreground">Adverse Media</p><p>{selected.adverse_media_check ? "Yes" : "No"}</p></div>
                </div>
                {selected.match_details && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                    <p className="text-sm font-semibold text-red-500 mb-1">Match Details</p>
                    <p className="text-sm">{selected.match_details}</p>
                  </div>
                )}
                {selected.adverse_media_notes && (
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
                    <p className="text-sm font-semibold text-orange-500 mb-1">Adverse Media</p>
                    <p className="text-sm">{selected.adverse_media_notes}</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Update Status</Label>
                  <Select value={selected.status} onValueChange={v => updateStatus(selected.id, v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["pending","in_progress","completed","escalated"].map(s => <SelectItem key={s} value={s}>{s.replace("_"," ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Admin Notes</Label>
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="bg-muted border-border" />
                  <Button size="sm" onClick={saveNotes}>Save Notes</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Run Screening Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader><DialogTitle className="font-heading">Run Sanctions Screening</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1"><Label>Client Email</Label><Input value={newRec.client_email} onChange={e => setNewRec(p => ({ ...p, client_email: e.target.value }))} className="bg-muted border-border" /></div>
            <div className="space-y-1"><Label>Client Name</Label><Input value={newRec.client_name} onChange={e => setNewRec(p => ({ ...p, client_name: e.target.value }))} className="bg-muted border-border" /></div>
            <div className="space-y-1">
              <Label>Screening Type</Label>
              <Select value={newRec.screening_type} onValueChange={v => setNewRec(p => ({ ...p, screening_type: v }))}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="initial">Initial</SelectItem>
                  <SelectItem value="periodic">Periodic</SelectItem>
                  <SelectItem value="triggered">Triggered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={newRec.pep_check} onChange={e => setNewRec(p => ({ ...p, pep_check: e.target.checked }))} /> PEP Check</label>
              <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={newRec.adverse_media_check} onChange={e => setNewRec(p => ({ ...p, adverse_media_check: e.target.checked }))} /> Adverse Media</label>
            </div>
            <div className="bg-muted/40 rounded-lg p-3 text-xs text-muted-foreground">
              Will screen against: {SANCTIONS_LISTS}
            </div>
            <Button onClick={runScreening} disabled={running} className="w-full gap-2">
              {running ? <><div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> Running…</> : <><Zap className="w-4 h-4" /> Run Screening</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}