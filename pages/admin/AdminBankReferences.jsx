import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusConfig = {
  requested:    { label: "Requested",    color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  under_review: { label: "Under Review", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  approved:     { label: "Approved",     color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  issued:       { label: "Issued",       color: "bg-green-500/10 text-green-500 border-green-500/20" },
  rejected:     { label: "Rejected",     color: "bg-red-500/10 text-red-500 border-red-500/20" },
};

const refTypeLabels = {
  standard: "Standard Reference", financial_standing: "Financial Standing",
  account_confirmation: "Account Confirmation", character_reference: "Character Reference",
};

export default function AdminBankReferences() {
  const [refs, setRefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [signatory, setSignatory] = useState("Jonathan H. Carrington III");
  const [sigTitle, setSigTitle] = useState("Head of Private Banking");

  const load = async () => {
    const data = await base44.entities.BankReference.list("-created_date");
    setRefs(data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    const updates = { status };
    if (status === "issued") {
      updates.issued_date = new Date().toISOString().split("T")[0];
      updates.signatory_name = signatory;
      updates.signatory_title = sigTitle;
    }
    await base44.entities.BankReference.update(id, updates);
    toast.success(`Reference letter ${status}`);
    await load();
    if (selected?.id === id) setSelected(p => ({ ...p, status }));
  };

  const saveNotes = async (id) => {
    await base44.entities.BankReference.update(id, {
      admin_notes: notes,
      signatory_name: signatory,
      signatory_title: sigTitle,
    });
    toast.success("Saved");
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Bank Reference Letters</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Total Requests", value: refs.length },
          { label: "Pending Review", value: refs.filter(r => r.status === "requested" || r.status === "under_review").length },
          { label: "Issued", value: refs.filter(r => r.status === "issued").length },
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
        {refs.map(ref => (
          <Card key={ref.id} className="border-border bg-card hover:border-primary/20 transition-colors cursor-pointer" onClick={() => { setSelected(ref); setNotes(ref.admin_notes || ""); setSignatory(ref.signatory_name || "Jonathan H. Carrington III"); setSigTitle(ref.signatory_title || "Head of Private Banking"); }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{ref.client_name} — {refTypeLabels[ref.reference_type]}</p>
                    <p className="text-xs text-muted-foreground">{ref.client_email} • {ref.reference_number} • {format(new Date(ref.created_date), "MMM dd, yyyy")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={`${statusConfig[ref.status]?.color} border`}>{statusConfig[ref.status]?.label}</Badge>
                  <Eye className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-lg bg-card border-border max-h-[85vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader><DialogTitle className="font-heading">Reference Letter Detail</DialogTitle></DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-muted-foreground block">Ref Number</span><span className="font-mono text-xs">{selected.reference_number}</span></div>
                  <div><span className="text-muted-foreground block">Client</span><span>{selected.client_name}</span></div>
                  <div><span className="text-muted-foreground block">Type</span><span>{refTypeLabels[selected.reference_type]}</span></div>
                  <div><span className="text-muted-foreground block">Addressed To</span><span>{selected.addressed_to || "General"}</span></div>
                </div>
                {selected.purpose && (
                  <div className="bg-muted rounded-lg p-3">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Purpose</span>
                    <p className="text-xs">{selected.purpose}</p>
                  </div>
                )}
                {selected.custom_paragraph && (
                  <div className="bg-muted rounded-lg p-3">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">Custom Paragraph</span>
                    <p className="text-xs">{selected.custom_paragraph}</p>
                  </div>
                )}
                <div className="space-y-3 border-t border-border pt-3">
                  <span className="text-sm font-semibold">Signatory Details</span>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Signatory Name</Label>
                    <Input value={signatory} onChange={e => setSignatory(e.target.value)} className="bg-muted border-border h-8 text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Signatory Title</Label>
                    <Input value={sigTitle} onChange={e => setSigTitle(e.target.value)} className="bg-muted border-border h-8 text-sm" />
                  </div>
                </div>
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
                  <Button size="sm" onClick={() => saveNotes(selected.id)} className="bg-primary text-primary-foreground">Save</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}