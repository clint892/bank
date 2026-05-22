import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, Upload, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Step5Funds({ data, onChange, onNext, onBack }) {
  const [uploading, setUploading] = useState(false);
  const valid = data.source_of_funds && data.source_of_funds_doc_url;
  

  const [uploadError, setUploadError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    if (file.size > 50 * 1024 * 1024) { setUploadError("File too large. Max 50MB."); return; }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange("source_of_funds_doc_url", file_url);
    } catch (err) {
      setUploadError("Upload failed: " + (err?.message || "Please try again."));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold mb-1">Source of Funds</h2>
        <p className="text-sm text-muted-foreground">Declare the origin of funds for your account. This is a regulatory requirement.</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Primary Source of Funds *</Label>
          <Select value={data.source_of_funds || ""} onValueChange={v => onChange("source_of_funds", v)}>
            <SelectTrigger className="bg-card border-border"><SelectValue placeholder="Select source" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="employment">Employment Income</SelectItem>
              <SelectItem value="business">Business Revenue</SelectItem>
              <SelectItem value="investment">Investment Returns</SelectItem>
              <SelectItem value="inheritance">Inheritance</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Supporting Document *</Label>
          <p className="text-xs text-muted-foreground">Employment contract, business registration, investment statement, or relevant proof.</p>
          {data.source_of_funds_doc_url ? (
            <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary">Document uploaded</span>
            </div>
          ) : (
            <label className="flex items-center gap-3 p-4 border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors bg-card">
              {uploading ? (
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-sm text-muted-foreground">{uploading ? "Uploading, please wait..." : "Tap to upload"}</span>
              <input type="file" className="hidden" onChange={handleFile} accept="image/jpeg,image/png,image/heic,application/pdf" />
            </label>
          )}
          {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
        </div>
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