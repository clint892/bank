import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Eye, FileText, User, CheckCircle2, Flag, Clock, AlertCircle, Shield } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const DOC_FIELDS = [
  { field: "passport_url", label: "Passport / ID" },
  { field: "proof_of_address_url", label: "Proof of Address" },
  { field: "selfie_url", label: "Selfie with ID" },
  { field: "incorporation_cert_url", label: "Cert of Incorporation" },
  { field: "directors_list_url", label: "Directors List" },
  { field: "shareholding_url", label: "Shareholding" },
  { field: "source_of_funds_doc_url", label: "Source of Funds" },
];

const verificationConfig = {
  not_submitted: {
    label: "Not Submitted",
    icon: AlertCircle,
    className: "bg-muted text-muted-foreground border-border",
  },
  pending_review: {
    label: "Pending Review",
    icon: Clock,
    className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  },
  verified: {
    label: "Verified",
    icon: CheckCircle2,
    className: "bg-green-500/10 text-green-500 border-green-500/20",
  },
  flagged: {
    label: "Flagged",
    icon: Flag,
    className: "bg-red-500/10 text-red-500 border-red-500/20",
  },
};

export default function AdminDocuments() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const apps = await base44.entities.ClientApplication.list("-created_date");
    setApplications(apps);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateVerification = async (appId, status) => {
    setSaving(true);
    await base44.entities.ClientApplication.update(appId, {
      doc_verification_status: status,
      doc_verification_notes: notes,
      doc_verification_date: new Date().toISOString(),
    });
    toast.success(`Documents marked as ${status}`);
    await load();
    setSelected(prev => prev ? { ...prev, doc_verification_status: status, doc_verification_notes: notes } : null);
    setSaving(false);
  };

  const openDialog = (app) => {
    setSelected(app);
    setNotes(app.doc_verification_notes || "");
  };

  const stats = {
    total: applications.filter(a => DOC_FIELDS.some(d => a[d.field])).length,
    pending: applications.filter(a => a.doc_verification_status === "pending_review").length,
    verified: applications.filter(a => a.doc_verification_status === "verified").length,
    flagged: applications.filter(a => a.doc_verification_status === "flagged").length,
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Document Verification</h1>
        <p className="text-sm text-muted-foreground">Review and verify KYC documents submitted by clients</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "With Documents", value: stats.total, icon: FileText, color: "text-foreground" },
          { label: "Pending Review", value: stats.pending, icon: Clock, color: "text-yellow-500" },
          { label: "Verified", value: stats.verified, icon: CheckCircle2, color: "text-green-500" },
          { label: "Flagged", value: stats.flagged, icon: Flag, color: "text-red-500" },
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

      {/* Application Cards */}
      {applications.map(app => {
        const docs = DOC_FIELDS.filter(d => app[d.field]);
        if (docs.length === 0) return null;

        const vStatus = app.doc_verification_status || "not_submitted";
        const vConfig = verificationConfig[vStatus];
        const VIcon = vConfig.icon;

        return (
          <Card key={app.id} className="border-border bg-card hover:border-primary/10 transition-colors">
            <CardContent className="p-5">
              {/* Header */}
              <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{app.full_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {app.email} • {format(new Date(app.created_date), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`${vConfig.className} border flex items-center gap-1 text-xs`}>
                    <VIcon className="w-3 h-3" />
                    {vConfig.label}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7 border-border"
                    onClick={() => openDialog(app)}
                  >
                    <Shield className="w-3 h-3 mr-1" />
                    Review
                  </Button>
                </div>
              </div>

              {/* Document Links */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {docs.map(d => (
                  <a
                    key={d.field}
                    href={app[d.field]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-xs font-medium truncate">{d.label}</span>
                    <Eye className="w-3 h-3 text-muted-foreground ml-auto flex-shrink-0" />
                  </a>
                ))}
              </div>

              {/* Verification date/notes if already reviewed */}
              {app.doc_verification_date && (
                <p className="text-xs text-muted-foreground mt-3">
                  Last reviewed: {format(new Date(app.doc_verification_date), "MMM dd, yyyy HH:mm")}
                  {app.doc_verification_notes && ` — "${app.doc_verification_notes}"`}
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Verification Dialog */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          {selected && (() => {
            const vStatus = selected.doc_verification_status || "not_submitted";
            const vConfig = verificationConfig[vStatus];
            const VIcon = vConfig.icon;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="font-heading">Verify Documents</DialogTitle>
                </DialogHeader>
                <div className="space-y-5">
                  <div className="bg-muted rounded-xl p-4 space-y-1">
                    <p className="font-semibold text-sm">{selected.full_name}</p>
                    <p className="text-xs text-muted-foreground">{selected.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-muted-foreground">Current status:</span>
                      <Badge className={`${vConfig.className} border flex items-center gap-1 text-xs`}>
                        <VIcon className="w-3 h-3" />
                        {vConfig.label}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Reviewer Notes (optional)</Label>
                    <Textarea
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Add notes about document quality, discrepancies, etc."
                      rows={3}
                      className="bg-muted border-border text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      disabled={saving}
                      onClick={() => updateVerification(selected.id, "verified")}
                      className="bg-green-600 hover:bg-green-700 text-white gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark Verified
                    </Button>
                    <Button
                      disabled={saving}
                      variant="outline"
                      onClick={() => updateVerification(selected.id, "flagged")}
                      className="border-red-500/30 text-red-500 hover:bg-red-500/10 gap-2"
                    >
                      <Flag className="w-4 h-4" />
                      Flag Issues
                    </Button>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}