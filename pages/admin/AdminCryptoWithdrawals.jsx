import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminCryptoWithdrawals() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await base44.entities.CurrencyExchange.filter({ status: "pending" }, "-created_date", 200);
      setItems(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load pending withdrawals");
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // Automatic processing via server-side function (optional)
  const handleAutoProcess = async (ex) => {
    if (processingId) return;
    setProcessingId(ex.id);
    try {
      await base44.entities.CurrencyExchange.update(ex.id, { status: "processing" });
      const res = await base44.functions.invoke("processCryptoWithdrawal", {
        exchange_id: ex.id,
        withdrawal_address: ex.withdrawal_address,
        withdrawal_network: ex.withdrawal_network,
        amount: ex.to_amount,
        currency: ex.to_currency,
      }).catch(e => ({ error: e }));

      if (res && !res.error) {
        await base44.entities.CurrencyExchange.update(ex.id, { status: "completed", tx_id: res.txid || res.tx_id });
        toast.success("Withdrawal processed on-chain");
      } else {
        await base44.entities.CurrencyExchange.update(ex.id, { status: "failed", provider_error: res?.error });
        toast.error("Processing failed. Marked as failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Approval failed");
      try { await base44.entities.CurrencyExchange.update(ex.id, { status: "failed", provider_error: err.message }); } catch {};
    }
    setProcessingId(null);
    load();
  };

  // Manual flow: admin marks the withdrawal as sent (records txid) without broadcasting
  const handleMarkSent = async (ex) => {
    if (processingId) return;
    const txid = window.prompt('Enter transaction ID (tx hash) after sending on-chain:', ex.tx_id || '');
    if (!txid) return;
    setProcessingId(ex.id);
    try {
      await base44.entities.CurrencyExchange.update(ex.id, {
        status: 'processing',
        tx_id: txid,
        sent_at: new Date().toISOString(),
        provider_response: { manual_mark_sent: true }
      });
      toast.success('Marked as sent (txid recorded)');
    } catch (err) {
      console.error(err);
      toast.error('Failed to mark as sent');
    }
    setProcessingId(null);
    load();
  };

  // Manual confirmation: admin confirms the tx is final/complete
  const handleConfirm = async (ex) => {
    if (processingId) return;
    // Optionally prompt to confirm or provide final txid
    const confirm = window.confirm('Confirm this withdrawal as completed?');
    if (!confirm) return;
    setProcessingId(ex.id);
    try {
      await base44.entities.CurrencyExchange.update(ex.id, {
        status: 'completed',
        confirmed_at: new Date().toISOString()
      });
      toast.success('Marked as completed');
    } catch (err) {
      console.error(err);
      toast.error('Failed to confirm completion');
    }
    setProcessingId(null);
    load();
  };

  const handleReject = async (ex) => {
    if (processingId) return;
    setProcessingId(ex.id);
    try {
      await base44.entities.CurrencyExchange.update(ex.id, { status: "rejected" });
      toast.success("Withdrawal rejected");
    } catch (err) {
      console.error(err);
      toast.error("Failed to reject");
    }
    setProcessingId(null);
    load();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Crypto Withdrawals</h1>
        <Button variant="outline" size="sm" onClick={load} className="gap-2">Refresh</Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <Card className="border-border bg-card"><CardContent className="p-8 text-center text-muted-foreground">No pending crypto withdrawals.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {items.map((ex) => (
            <Card key={ex.id} className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{ex.client_email} • {ex.reference}</p>
                    <p className="text-xs text-muted-foreground font-mono">{format(new Date(ex.created_date || Date.now()), "MMM dd, yyyy HH:mm")}</p>
                    <div className="mt-2 text-sm">
                      <div>Sold: {ex.from_currency} {ex.from_amount}</div>
                      <div>Receive: {ex.to_currency} {ex.to_amount}</div>
                      <div>To: <span className="font-mono break-all">{ex.withdrawal_address}</span></div>
                      <div className="text-xs text-muted-foreground">{ex.withdrawal_network} • {ex.external_exchange || "External exchange"}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">{ex.status}</Badge>
                    <Button size="sm" className="gap-2" onClick={() => handleMarkSent(ex)} disabled={processingId === ex.id}>
                      Mark Sent
                    </Button>
                    <Button size="sm" className="gap-2" onClick={() => handleConfirm(ex)} disabled={processingId === ex.id || ex.status !== 'processing'}>
                      Confirm Completed
                    </Button>
                    <Button size="sm" className="gap-2" onClick={() => handleAutoProcess(ex)} disabled={processingId === ex.id}>
                      Auto Process
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleReject(ex)} disabled={processingId === ex.id}>
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
