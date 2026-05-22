import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500",
  active: "bg-green-500/10 text-green-500",
  matured: "bg-blue-500/10 text-blue-500",
  withdrawn: "bg-muted text-muted-foreground",
};

export default function AdminFixedDeposits() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data = await base44.entities.FixedDeposit.list("-created_date");
    setDeposits(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (dep, newStatus) => {
    await base44.entities.FixedDeposit.update(dep.id, { status: newStatus });
    toast.success(`Deposit marked as ${newStatus}`);
    await load();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Fixed-Term Deposits</h1>
        <p className="text-sm text-muted-foreground">{deposits.length} deposit applications</p>
      </div>

      {deposits.length === 0 ? (
        <Card className="border-border bg-card"><CardContent className="p-12 text-center text-muted-foreground">No deposits yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {deposits.map(dep => (
            <Card key={dep.id} className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium font-mono">{dep.deposit_reference}</p>
                      <p className="text-xs text-muted-foreground">{dep.client_email} • {dep.term_months} months @ {dep.interest_rate_pa}% p.a.</p>
                      <p className="text-xs text-muted-foreground">Matures: {dep.maturity_date ? format(new Date(dep.maturity_date), "dd MMM yyyy") : "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{dep.currency} {Number(dep.principal_amount).toLocaleString()}</p>
                      <p className="text-xs text-green-400">+{dep.currency} {Number(dep.interest_earned || 0).toLocaleString(undefined, {minimumFractionDigits: 2})} interest</p>
                    </div>
                    <Select value={dep.status} onValueChange={v => updateStatus(dep, v)}>
                      <SelectTrigger className={`w-32 h-8 text-xs border-none ${statusColors[dep.status]}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="matured">Matured</SelectItem>
                        <SelectItem value="withdrawn">Withdrawn</SelectItem>
                      </SelectContent>
                    </Select>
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