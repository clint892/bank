import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Landmark, Lock, ArrowLeftRight, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";

const TO_USD = { USD: 1, EUR: 1.082, GBP: 1.264, AED: 0.272 };

const fmt = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

export default function PortfolioSummary({ assets, skrs, escrows, transactions }) {
  // Asset management total
  const assetsUSD = assets
    .filter(a => a.status === "active")
    .reduce((s, a) => s + (a.current_value_usd || a.purchase_price * (TO_USD[a.purchase_currency] || 1)), 0);

  // SKR issued value
  const skrUSD = skrs
    .filter(s => s.status === "issued")
    .reduce((s, r) => s + (r.face_value || 0) * (TO_USD[r.currency] || 1), 0);

  // Active escrow value
  const escrowUSD = escrows
    .filter(e => ["funded", "conditions_met"].includes(e.status))
    .reduce((s, e) => s + (e.amount || 0) * (TO_USD[e.currency] || 1), 0);

  // Total tx volume (completed)
  const txVolume = transactions
    .filter(t => t.status === "completed")
    .reduce((s, t) => s + (t.amount || 0) * (TO_USD[t.currency] || 1), 0);

  const items = [
    { icon: BarChart3, label: "Asset Portfolio", value: fmt(assetsUSD), sub: `${assets.filter(a => a.status === "active").length} active holdings`, path: "/dashboard/assets", color: "text-primary", bg: "bg-primary/10" },
    { icon: Landmark, label: "SKR Instruments", value: fmt(skrUSD), sub: `${skrs.filter(s => s.status === "issued").length} issued receipts`, path: "/dashboard/skr", color: "text-blue-400", bg: "bg-blue-400/10" },
    { icon: Lock, label: "Escrow Held", value: fmt(escrowUSD), sub: `${escrows.filter(e => ["funded","conditions_met"].includes(e.status)).length} active accounts`, path: "/dashboard/escrow", color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { icon: ArrowLeftRight, label: "FX Volume (total)", value: fmt(txVolume), sub: `${transactions.filter(t => t.status === "completed").length} completed transfers`, path: "/dashboard/transactions", color: "text-purple-400", bg: "bg-purple-400/10" },
  ];

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <CardTitle className="text-base">Portfolio Summary</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {items.map((item, i) => (
            <Link key={i} to={item.path} className="group">
              <div className="bg-muted/40 border border-border/50 rounded-xl p-4 hover:border-primary/30 hover:bg-muted/60 transition-all duration-200">
                <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center mb-3`}>
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className={`font-mono font-bold text-sm ${item.color}`}>{item.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}