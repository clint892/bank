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
import { Search, RefreshCw, FileText, AlertTriangle, CheckCircle2, Clock, Plus } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  submitted: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  verified: "bg-green-500/10 text-green-500 border-green-500/20",
  expired: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  flagged: "bg-red-500/10 text-red-500 border-red-500/20",
};

export default function AdminTaxDeclarations() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newRec, setNewRec] = useState({ client_email: "", client_name: "", tax_country: "", tin: "", fatca_status: "non_us_person", crs_reportable: false, crs_countries: "", declaration_date: "", review_due_date: "", status: "pending" });

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.TaxDeclaration.list("-created_date", 200);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await base44.entities.TaxDeclaration.update(id, { status });
    toast.success("Status updated");
    load();
    if (selected?.id === id) setSelected(p => ({ ...p, status }));
  };

  const saveNotes = async () => {
    await base44.entities.TaxDeclaration.update(selected.id, { admin_notes: notes });
    toast.success("Notes saved");
  };

  const createRecord = async () => {
    await base44.entities.TaxDeclaration.create(newRec);
    toast.success("Tax declaration created");
    setShowCreate(false);
    setNewRec({ client_email: "", client_name: "", tax_country: "", tin: "", fatca_status: "non_us_person", crs_reportable: false, crs_countries: "", declaration_date: "", review_due_date: "", status: "pending" });
    load();
  };

  const filtered = records.filter(r => !search || r.client_name?.toLowerCase().includes(search.toLowerCase()) || r.client_email?.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: records.length,
    pending: records.filter(r => r.status === "pending").length,
    verified: records.filter(r => r.status === "verified").length,
    flagged: records.filter(r => r.status === "flagged" || r.status === "expired").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Tax Residence Declarations</h1>
        <Button onClick={() => setShowCreate(true)} className="gap-2"><Plus className="w-4 h-4" /> New Declaration</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, icon: FileText, color: "text-foreground" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-500" },
          { label: "Verified", value: stats.verified, icon: CheckCircle2, color: "text-green-500" },
          { label: "Flagged/Expired", value: stats.flagged, icon: AlertTriangle, color: "text-red-500" },
        ].map((s, i) => (
          <Card key={i}><CardContent className="p-4 flex items-center gap-3"><s.icon className={`w-5 h-5 ${s.color}`} /><div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></CardContent></Card>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="pl-9 bg-card border-border" />
      </div>

      <div className="space-y-3">
        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> :
          filtered.map(r => (
            <Card key={r.id} className="cursor-pointer hover:border-primary/20 transition-colors" onClick={() => { setSelected(r); setNotes(r.admin_notes || ""); }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-medium">{r.client_name}</p>
                    <p className="text-xs text-muted-foreground">{r.client_email} • {r.tax_country} • TIN: {r.tin || "N/A"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">FATCA: {r.fatca_status?.replace(/_/g, " ")} • CRS: {r.crs_reportable ? "Reportable" : "Not Reportable"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.review_due_date && <span className="text-xs text-muted-foreground">Review: {format(new Date(r.review_due_date), "MMM dd, yyyy")}</span>}
                    <Badge variant="outline" className={`${statusColors[r.status]} border`}>{r.status}</Badge>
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
              <DialogHeader className="">
                <DialogTitle className="font-heading">Tax Declaration — {selected.client_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Email</p><p className="font-medium">{selected.client_email}</p></div>
                  <div><p className="text-muted-foreground">Tax Country</p><p className="font-medium">{selected.tax_country}</p></div>
                  <div><p className="text-muted-foreground">TIN</p><p className="font-mono">{selected.tin || "N/A"}</p></div>
                  <div><p className="text-muted-foreground">FATCA Status</p><p className="capitalize">{selected.fatca_status?.replace(/_/g, " ")}</p></div>
                  <div><p className="text-muted-foreground">CRS Reportable</p><p>{selected.crs_reportable ? "Yes" : "No"}</p></div>
                  <div><p className="text-muted-foreground">CRS Countries</p><p>{selected.crs_countries || "—"}</p></div>
                  <div><p className="text-muted-foreground">Declaration Date</p><p>{selected.declaration_date || "—"}</p></div>
                  <div><p className="text-muted-foreground">Review Due</p><p>{selected.review_due_date || "—"}</p></div>
                </div>
                {selected.document_url && <a href={selected.document_url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">View Document</a>}
                <div className="space-y-2">
                  <Label>Update Status</Label>
                  <Select value={selected.status} onValueChange={v => updateStatus(selected.id, v)}>
                    <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["pending","submitted","verified","expired","flagged"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-card border-border">
          <DialogHeader className="">
            <DialogTitle className="font-heading">New Tax Declaration</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {[
              { label: "Client Email", key: "client_email", type: "text" },
              { label: "Client Name", key: "client_name", type: "text" },
              { label: "Tax Country", key: "tax_country", type: "text" },
              { label: "TIN", key: "tin", type: "text" },
              { label: "CRS Countries", key: "crs_countries", type: "text" },
              { label: "Declaration Date", key: "declaration_date", type: "date" },
              { label: "Review Due Date", key: "review_due_date", type: "date" },
            ].map(f => (
              <div key={f.key} className="space-y-1">
                <Label>{f.label}</Label>
                <Input type={f.type} value={newRec[f.key]} onChange={e => setNewRec(p => ({ ...p, [f.key]: e.target.value }))} className="bg-muted border-border" />
              </div>
            ))}
            <div className="space-y-1">
              <Label>FATCA Status</Label>
              <Select value={newRec.fatca_status} onValueChange={v => setNewRec(p => ({ ...p, fatca_status: v }))}>
                <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="us_person">US Person</SelectItem>
                  <SelectItem value="non_us_person">Non-US Person</SelectItem>
                  <SelectItem value="entity">Entity</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="crs" checked={newRec.crs_reportable} onChange={e => setNewRec(p => ({ ...p, crs_reportable: e.target.checked }))} />
              <Label htmlFor="crs">CRS Reportable</Label>
            </div>
            <Button onClick={createRecord} className="w-full">Create Declaration</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}