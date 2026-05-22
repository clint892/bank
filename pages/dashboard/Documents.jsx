import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, FileText, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function Documents() {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState({});

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      const apps = await base44.entities.ClientApplication.filter({ email: me.email });
      if (apps.length > 0) setApplication(apps[0]);
      setLoading(false);
    };
    load();
  }, []);

  const handleUpload = async (field, file) => {
    if (!file || !application) return;
    setUploading(prev => ({ ...prev, [field]: true }));
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.ClientApplication.update(application.id, { [field]: file_url });
    setApplication(prev => ({ ...prev, [field]: file_url }));
    toast.success("Document uploaded successfully!");
    setUploading(prev => ({ ...prev, [field]: false }));
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (!application) {
    return <div className="text-center py-16"><p className="text-muted-foreground">No application found.</p></div>;
  }

  const isPersonal = application.account_type === "personal";
  const docs = isPersonal
    ? [
        { field: "passport_url", label: "Passport / Government ID" },
        { field: "proof_of_address_url", label: "Proof of Address" },
        { field: "selfie_url", label: "Selfie with ID" },
        { field: "source_of_funds_doc_url", label: "Source of Funds Document" },
      ]
    : [
        { field: "incorporation_cert_url", label: "Certificate of Incorporation" },
        { field: "directors_list_url", label: "Directors List" },
        { field: "shareholding_url", label: "Shareholding Structure" },
        { field: "source_of_funds_doc_url", label: "Source of Funds Document" },
      ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Documents</h1>
        <p className="text-sm text-muted-foreground">View and upload your verification documents</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {docs.map((doc) => (
          <Card key={doc.field} className="border-border bg-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <Label className="text-sm font-medium">{doc.label}</Label>
                </div>
                {application[doc.field] && (
                  <a href={application[doc.field]} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="icon" className="h-7 w-7"><ExternalLink className="w-3 h-3" /></Button>
                  </a>
                )}
              </div>
              {application[doc.field] ? (
                <div className="flex items-center gap-2 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-500">Uploaded</span>
                </div>
              ) : (
                <label className="flex items-center gap-3 p-3 border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors bg-muted">
                  {uploading[doc.field] ? (
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="text-sm text-muted-foreground">{uploading[doc.field] ? "Uploading..." : "Upload"}</span>
                  <input type="file" className="hidden" onChange={e => handleUpload(doc.field, e.target.files?.[0])} accept="image/*,.pdf" />
                </label>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}