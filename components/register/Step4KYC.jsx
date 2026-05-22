import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Upload, CheckCircle2, FileText } from "lucide-react";
import { base44 } from "@/api/base44Client";

function FileUploadField({ label, value, onUpload, description }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size > 50 * 1024 * 1024) {
      setError("File too large. Max 50MB.");
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onUpload(file_url);
    } catch (err) {
      setError("Upload failed: " + (err?.message || "Please try again."));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      {value ? (
        <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          <span className="text-sm text-primary">Document uploaded</span>
        </div>
      ) : (
        <label className="flex items-center gap-3 p-4 border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors bg-card">
          {uploading ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
          ) : (
            <Upload className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          )}
          <span className="text-sm text-muted-foreground">{uploading ? "Uploading, please wait..." : "Tap to upload document"}</span>
          <input type="file" className="hidden" onChange={handleFile} accept="image/jpeg,image/png,image/heic,application/pdf" />
        </label>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function Step4KYC({ data, onChange, onNext, onBack }) {
  const isPersonal = data.account_type === "personal";

  const valid = isPersonal
    ? data.passport_url && data.proof_of_address_url && data.selfie_url
    : data.incorporation_cert_url && data.directors_list_url && data.shareholding_url;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">KYC Document Upload</h2>
        <p className="text-sm text-muted-foreground">
          {isPersonal ? "Upload your identity verification documents." : "Upload corporate documentation."}
        </p>
      </div>
      <div className="bg-card border border-border rounded-xl p-4 flex items-start gap-3">
        <FileText className="w-5 h-5 text-primary mt-0.5" />
        <div className="text-sm">
          <p className="font-medium">Accepted Formats</p>
          <p className="text-muted-foreground">PDF, JPG, PNG — Maximum 10MB per file</p>
        </div>
      </div>
      <div className="space-y-4">
        {isPersonal ? (
          <>
            <FileUploadField label="Passport / Government ID *" value={data.passport_url} onUpload={v => onChange("passport_url", v)} description="Clear copy of your passport or national ID" />
            <FileUploadField label="Proof of Address *" value={data.proof_of_address_url} onUpload={v => onChange("proof_of_address_url", v)} description="Utility bill or bank statement (less than 3 months old)" />
            <FileUploadField label="Selfie with ID *" value={data.selfie_url} onUpload={v => onChange("selfie_url", v)} description="Photo of yourself holding your ID document" />
          </>
        ) : (
          <>
            <FileUploadField label="Certificate of Incorporation *" value={data.incorporation_cert_url} onUpload={v => onChange("incorporation_cert_url", v)} />
            <FileUploadField label="Directors List *" value={data.directors_list_url} onUpload={v => onChange("directors_list_url", v)} />
            <FileUploadField label="Shareholding Structure *" value={data.shareholding_url} onUpload={v => onChange("shareholding_url", v)} />
          </>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Button>
        <Button onClick={onNext} disabled={!valid} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          Continue <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}