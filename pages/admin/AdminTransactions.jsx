import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import TransactionHistoryTab from "@/components/admin/TransactionHistoryTab";

const statusColors = {
  pending:    "bg-yellow-500/10 text-yellow-500",
  processing: "bg-blue-500/10 text-blue-500",
  completed:  "bg-green-500/10 text-green-500",
  flagged:    "bg-red-500/10 text-red-500",
};

async function logAudit({ entity_id, action, field_changed, old_value, new_value, notes, reference }) {
  const user = await base44.auth.me();
  await base44.entities.AuditLog.create({
    entity_type: "Transaction",
    entity_id,
    action,
    performed_by: user?.email || "admin",
    performed_by_role: "admin",
    field_changed: field_changed || null,
    old_value: old_value?.toString() || null,
    new_value: new_value?.toString() || null,
    notes: notes || null,
    related_reference: reference || null,
  });
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    const txs = await base44.entities.Transaction.list("-created_date");
    setTransactions(txs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (tx, newStatus) => {
    const oldStatus = tx.status;
    await base44.entities.Transaction.update(tx.id, { status: newStatus });

    // Determine action type
    let action = "status_change";
    if (newStatus === "completed") action = "approval";
    else if (newStatus === "flagged") action = "flagged";

    await logAudit({
      entity_id: tx.id,
      action,
      field_changed: "status",
      old_value: oldStatus,
      new_value: newStatus,
      reference: tx.swift_reference,
    });

    toast.success(`Transaction marked as ${newStatus}`);

    // Update local state
    setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, status: newStatus } : t));
    if (selected?.id === tx.id) setSelected(prev => ({ ...prev, status: newStatus }));
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">All Transactions</h1>
        <p className="text-sm text-muted-foreground">{transactions.length} wire transfers</p>
      </div>

      {transactions.length === 0 ? (
        <Card className="border-border bg-card"><CardContent className="p-12 text-center text-muted-foreground">No transactions yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {transactions.map(tx => (
            <Card key={tx.id} className="border-border bg-card hover:border-primary/30 transition-colors cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3" onClick={() => setSelected(tx)}>
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <ArrowUpRight className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tx.sender_name} → {tx.recipient_name}</p>
                      <p className="text-xs text-muted-foreground">{tx.client_email} • {tx.swift_reference} • {format(new Date(tx.created_date), "MMM dd, yyyy HH:mm")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{tx.currency} {tx.amount?.toLocaleString()}</p>
                    </div>
                    <Select value={tx.status} onValueChange={v => updateStatus(tx, v)}>
                      <SelectTrigger className={`w-32 h-8 text-xs ${statusColors[tx.status]} border-none`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="flagged">Flagged</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSelected(tx)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={o => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-lg">
                  {selected.sender_name} → {selected.recipient_name}
                </DialogTitle>
                <p className="text-sm text-muted-foreground">{selected.swift_reference}</p>
              </DialogHeader>

              <Tabs defaultValue="details">
                <TabsList className="w-full">
                  <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
                  <TabsTrigger value="history" className="flex-1">History</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                      ["Transaction ID", selected.transaction_id],
                      ["SWIFT Ref", selected.swift_reference],
                      ["Amount", `${selected.currency} ${selected.amount?.toLocaleString()}`],
                      ["Status", selected.status],
                      ["Value Date", selected.value_date],
                      ["Purpose", selected.purpose],
                      ["Reference", selected.reference],
                      ["Sender", selected.sender_name],
                      ["Sender Account", selected.sender_account],
                      ["Sender SWIFT", selected.sender_swift],
                      ["Recipient", selected.recipient_name],
                      ["Recipient Bank", selected.recipient_bank],
                      ["Recipient SWIFT", selected.recipient_swift],
                      ["Recipient IBAN", selected.recipient_iban || "—"],
                      ["Recipient Country", selected.recipient_country],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-muted/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">{label}</p>
                        <p className="font-medium capitalize">{value || "—"}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-sm text-muted-foreground">Change status:</span>
                    <Select value={selected.status} onValueChange={v => updateStatus(selected, v)}>
                      <SelectTrigger className={`w-36 h-8 text-xs ${statusColors[selected.status]} border-none`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="flagged">Flagged</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                  <TransactionHistoryTab transactionId={selected.id} />
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}