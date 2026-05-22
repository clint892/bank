import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RepeatIcon, Calendar } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  active: "bg-green-500/10 text-green-500",
  paused: "bg-yellow-500/10 text-yellow-500",
  cancelled: "bg-red-500/10 text-red-500",
  completed: "bg-blue-500/10 text-blue-500",
};

export default function AdminStandingOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data = await base44.entities.StandingOrder.list("-created_date");
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (order, newStatus) => {
    await base44.entities.StandingOrder.update(order.id, { status: newStatus });
    toast.success(`Standing order ${newStatus}`);
    await load();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Standing Orders</h1>
        <p className="text-sm text-muted-foreground">{orders.length} recurring payment instructions</p>
      </div>

      {orders.length === 0 ? (
        <Card className="border-border bg-card"><CardContent className="p-12 text-center text-muted-foreground">No standing orders yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <Card key={order.id} className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <RepeatIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{order.recipient_name} — {order.recipient_bank}</p>
                      <p className="text-xs text-muted-foreground">{order.client_email} • {order.frequency}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        Next: {order.next_execution_date ? format(new Date(order.next_execution_date), "dd MMM yyyy") : "—"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{order.currency} {Number(order.amount).toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{order.executions_count || 0} executions</p>
                    </div>
                    <Select value={order.status} onValueChange={v => updateStatus(order, v)}>
                      <SelectTrigger className={`w-28 h-8 text-xs border-none ${statusColors[order.status]}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="paused">Paused</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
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