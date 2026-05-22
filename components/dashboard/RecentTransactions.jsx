import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

const statusConfig = {
  completed: { icon: CheckCircle2, color: "text-green-400", bg: "bg-green-400/10", label: "Completed" },
  pending: { icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10", label: "Pending" },
  processing: { icon: RefreshCw, color: "text-blue-400", bg: "bg-blue-400/10", label: "Processing" },
  flagged: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-400/10", label: "Flagged" },
};

const CURRENCY_SYMBOLS = { USD: "$", EUR: "€", GBP: "£", AED: "د.إ" };

export default function RecentTransactions({ transactions, userEmail }) {
  const recent = [...transactions]
    .sort((a, b) => new Date(/** @type {string | number | Date} */(b.created_date)).getTime() - new Date(/** @type {string | number | Date} */(a.created_date)).getTime())
    .slice(0, 6);

  if (recent.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground text-sm">No transactions yet.</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Transactions</CardTitle>
        <Link to="/dashboard/transactions" className="text-xs text-primary hover:underline">View all →</Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {recent.map((txn, i) => {
            const cfg = statusConfig[txn.status] || statusConfig.pending;
            const StatusIcon = cfg.icon;
            const isOutbound = txn.sender_name && txn.client_email === userEmail;
            const symbol = CURRENCY_SYMBOLS[txn.currency] || "$";

            return (
              <div key={i} className="flex items-center gap-3 px-6 py-3.5 hover:bg-muted/30 transition-colors">
                {/* Direction icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isOutbound ? "bg-red-400/10" : "bg-green-400/10"}`}>
                  {isOutbound
                    ? <ArrowUpRight className="w-4 h-4 text-red-400" />
                    : <ArrowDownLeft className="w-4 h-4 text-green-400" />
                  }
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{txn.recipient_name || txn.sender_name || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {txn.reference || txn.purpose || "Wire Transfer"} · {txn.value_date || new Date(txn.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>

                {/* Status */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${cfg.bg} flex-shrink-0`}>
                  <StatusIcon className={`w-3 h-3 ${cfg.color}`} />
                </div>

                {/* Amount */}
                <div className="text-right flex-shrink-0">
                  <p className={`text-sm font-mono font-semibold ${isOutbound ? "text-red-400" : "text-green-400"}`}>
                    {isOutbound ? "-" : "+"}{symbol}{(txn.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground">{txn.currency}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}