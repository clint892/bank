import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Eye, CheckCircle2, X, AlertTriangle, Users, Clock, Shield } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  restricted: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

const riskColors = {
  low: "bg-green-500/10 text-green-500",
  medium: "bg-yellow-500/10 text-yellow-500",
  high: "bg-red-500/10 text-red-500",
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");

  const load = async () => {
    const res = await base44.functions.invoke('getAllApplications', {});
    setApplications(res.data.applications || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await base44.entities.ClientApplication.update(id, { status });
    toast.success(`Application ${status}`);
    await load();
    if (selected?.id === id) setSelected(prev => ({ ...prev, status }));
  };

  const updateRisk = async (id, risk_score) => {
    await base44.entities.ClientApplication.update(id, { risk_score });
    toast.success("Risk score updated");
    await load();
  };

  const saveNotes = async (id) => {
    await base44.entities.ClientApplication.update(id, { admin_notes: notes });
    toast.success("Notes saved");
  };

  const filtered = applications.filter(app => {
    const matchSearch = !search || app.full_name?.toLowerCase().includes(search.toLowerCase()) || app.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || app.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === "pending").length,
    approved: applications.filter(a => a.status === "approved").length,
    rejected: applications.filter(a => a.status === "rejected").length,
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Client Applications</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, icon: Users, color: "text-foreground" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-500" },
          { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "text-green-500" },
          { label: "Rejected", value: stats.rejected, icon: X, color: "text-red-500" },
        ].map((s, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="pl-9 bg-card border-border" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="under_review">Under Review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="restricted">Restricted</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map(app => (
          <Card key={app.id} className="border-border bg-card hover:border-primary/20 transition-colors cursor-pointer" onClick={() => { setSelected(app); setNotes(app.admin_notes || ""); }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="font-medium">{app.full_name}</p>
                  <p className="text-xs text-muted-foreground">{app.email} • {app.account_type} • {format(new Date(app.created_date), "MMM dd, yyyy")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={riskColors[app.risk_score]}>{app.risk_score} risk</Badge>
                  <Badge className={`${statusColors[app.status]} border`}>{app.status?.replace("_", " ")}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading">{selected.full_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-muted-foreground">Email:</span><p className="font-medium">{selected.email}</p></div>
                  <div><span className="text-muted-foreground">Phone:</span><p>{selected.phone}</p></div>
                  <div><span className="text-muted-foreground">Nationality:</span><p>{selected.nationality}</p></div>
                  <div><span className="text-muted-foreground">Country:</span><p>{selected.country_of_residence}</p></div>
                  <div><span className="text-muted-foreground">Account Type:</span><p className="capitalize">{selected.account_type}</p></div>
                  <div><span className="text-muted-foreground">Currency:</span><p>{selected.preferred_currency}</p></div>
                  <div><span className="text-muted-foreground">Monthly Volume:</span><p>{selected.expected_monthly_volume}</p></div>
                  <div><span className="text-muted-foreground">Source of Funds:</span><p className="capitalize">{selected.source_of_funds}</p></div>
                  <div><span className="text-muted-foreground">PEP Status:</span><p>{selected.is_pep ? "Yes" : "No"}</p></div>
                  <div><span className="text-muted-foreground">Account #:</span><p className="font-mono">{selected.account_number}</p></div>
                </div>

                {/* Documents */}
                <div>
                  <Label className="text-sm font-semibold">Uploaded Documents</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {["passport_url", "proof_of_address_url", "selfie_url", "incorporation_cert_url", "directors_list_url", "shareholding_url", "source_of_funds_doc_url"]
                      .filter(f => selected[f])
                      .map(f => (
                        <a key={f} href={selected[f]} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {f.replace(/_url|_/g, " ").trim()}
                        </a>
                      ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  <Label className="w-full text-sm font-semibold">Actions</Label>
                  <Select value={selected.status} onValueChange={v => updateStatus(selected.id, v)}>
                    <SelectTrigger className="w-40 bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="restricted">Restricted</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selected.risk_score} onValueChange={v => updateRisk(selected.id, v)}>
                    <SelectTrigger className="w-40 bg-muted border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Risk</SelectItem>
                      <SelectItem value="medium">Medium Risk</SelectItem>
                      <SelectItem value="high">High Risk</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Admin Notes</Label>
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