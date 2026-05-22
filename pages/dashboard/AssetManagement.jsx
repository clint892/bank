import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Vault, TrendingUp, TrendingDown, RefreshCw, Plus, Loader2, BarChart3,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, subDays } from "date-fns";
import AssetTrendLine from "@/components/dashboard/AssetTrendLine";

// ─── Constants ──────────────────────────────────────────────────────────────

const CLASS_META = {
  gold_bullion:      { label: "Gold Bullion",       color: "#C9A84C", icon: "🥇" },
  sovereign_bonds:   { label: "Sovereign Bonds",    color: "#4B7FBF", icon: "📄" },
  equity_portfolio:  { label: "Equities",           color: "#3DAA77", icon: "📈" },
  cash_deposit:      { label: "Cash Deposit",       color: "#8B5CF6", icon: "💵" },
  real_estate:       { label: "Real Estate",        color: "#EC4899", icon: "🏢" },
  commodities:       { label: "Commodities",        color: "#F97316", icon: "🛢️" },
};

// Simulated live price drift (% per refresh)
const DRIFT = {
  gold_bullion:     () => 1 + (Math.random() - 0.47) * 0.003,
  sovereign_bonds:  () => 1 + (Math.random() - 0.49) * 0.001,
  equity_portfolio: () => 1 + (Math.random() - 0.46) * 0.005,
  cash_deposit:     () => 1,
  real_estate:      () => 1 + (Math.random() - 0.48) * 0.002,
  commodities:      () => 1 + (Math.random() - 0.47) * 0.004,
};

// Generate 90-day portfolio trend
function buildPortfolioHistory(totalUSD) {
  const points = 90;
  let val = totalUSD * 0.78;
  return Array.from({ length: points }, (_, i) => {
    val = val * (1 + (Math.random() - 0.47) * 0.008);
    return {
      date: format(subDays(new Date(), points - i), "MMM dd"),
      value: Math.round(val),
    };
  }).concat([{ date: "Today", value: Math.round(totalUSD) }]);
}

const fmt = (n) => "$" + (n || 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
const fmtPct = (n) => (n >= 0 ? "+" : "") + n.toFixed(2) + "%";

// ─── Component ──────────────────────────────────────────────────────────────

export default function AssetManagement() {
  const [assets, setAssets] = useState([]);
  const [liveValues, setLiveValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [adding, setAdding] = useState(false);
  const [clientEmail, setClientEmail] = useState("");

  const [form, setForm] = useState({
    asset_class: "gold_bullion",
    asset_name: "",
    ticker: "",
    quantity: "",
    purchase_price: "",
    purchase_currency: "USD",
    purchase_date: "",
    notes: "",
  });

  // Fetch assets
  const load = useCallback(async () => {
    const me = await base44.auth.me();
    setClientEmail(me.email);
    const data = await base44.entities.VaultAsset.filter({ client_email: me.email, status: "active" }, "-created_date", 100);
    setAssets(data);
    const init = {};
    data.forEach(a => { init[a.id] = a.current_value_usd || a.quantity * a.purchase_price; });
    setLiveValues(init);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Simulate live price ticks every 4s
  useEffect(() => {
    if (assets.length === 0) return;
    const interval = setInterval(() => {
      setLiveValues(prev => {
        const next = { ...prev };
        assets.forEach(a => {
          const drift = DRIFT[a.asset_class] || (() => 1);
          next[a.id] = (prev[a.id] || a.quantity * a.purchase_price) * drift();
        });
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [assets]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const handleAdd = async () => {
    if (!form.asset_name || !form.quantity || !form.purchase_price) return;
    setAdding(true);
    const initValue = parseFloat(form.quantity) * parseFloat(form.purchase_price);
    const created = await base44.entities.VaultAsset.create({
      client_email: clientEmail,
      ...form,
      quantity: parseFloat(form.quantity),
      purchase_price: parseFloat(form.purchase_price),
      current_value_usd: initValue,
      status: "active",
    });
    setAssets(prev => [created, ...prev]);
    setLiveValues(prev => ({ ...prev, [created.id]: initValue }));
    setShowAddDialog(false);
    setForm({ asset_class: "gold_bullion", asset_name: "", ticker: "", quantity: "", purchase_price: "", purchase_currency: "USD", purchase_date: "", notes: "" });
    setAdding(false);
  };

  // ─── Derived metrics ───────────────────────────────────────────────────────
  const totalLive = Object.values(liveValues).reduce((s, v) => s + v, 0);
  const totalCost = assets.reduce((s, a) => s + a.quantity * a.purchase_price, 0);
  const totalPnL = totalLive - totalCost;
  const totalPnLPct = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  // Group by asset class for pie
  const byClass = {};
  assets.forEach(a => {
    const v = liveValues[a.id] || 0;
    byClass[a.asset_class] = (byClass[a.asset_class] || 0) + v;
  });
  const pieData = Object.entries(byClass).map(([cls, val]) => ({
    name: CLASS_META[cls]?.label || cls,
    value: Math.round(val),
    color: CLASS_META[cls]?.color || "#888",
  }));

  const history = buildPortfolioHistory(totalLive);

  // ─── Render ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Asset Management</h1>
          <p className="text-sm text-muted-foreground">Live vault holdings with real-time valuation</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing} className="gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-3.5 h-3.5" /> Add Asset
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Portfolio Value", value: fmt(totalLive), sub: "Live USD equivalent" },
          { label: "Total Cost Basis", value: fmt(totalCost), sub: "At purchase price" },
          {
            label: "Unrealised P&L",
            value: fmt(Math.abs(totalPnL)),
            sub: fmtPct(totalPnLPct),
            positive: totalPnL >= 0,
          },
          { label: "Holdings", value: assets.length.toString(), sub: `${Object.keys(byClass).length} asset classes` },
        ].map((k, i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className={`font-mono font-bold text-xl mt-1 ${k.positive === false ? "text-red-400" : k.positive ? "text-green-400" : ""}`}>
                {k.positive === false ? "-" : k.positive ? "+" : ""}{k.value}
              </p>
              <p className={`text-xs mt-0.5 ${k.positive === false ? "text-red-400" : k.positive ? "text-green-400" : "text-muted-foreground"}`}>
                {k.sub}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Portfolio Trend + Allocation */}
      <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
        {/* 90-day Area Chart */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> 90-Day Portfolio Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={history} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 30% 14%)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#666" }} interval={14} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => "$" + (v / 1000).toFixed(0) + "k"} tick={{ fontSize: 10, fill: "#666" }} axisLine={false} tickLine={false} width={52} />
                <Tooltip
                  formatter={(v) => [fmt(v), "Portfolio"]}
                  contentStyle={{ background: "hsl(220 25% 7%)", border: "1px solid hsl(214 30% 16%)", borderRadius: 8, fontSize: 12 }}
                />
                <Area type="monotone" dataKey="value" stroke="#C9A84C" strokeWidth={2} fill="url(#portfolioGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Allocation Donut */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No assets yet</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                      {pieData.map((d, i) => <Cell key={i} fill={d.color} strokeWidth={0} />)}
                    </Pie>
                    <Tooltip
                      formatter={(v) => [fmt(v)]}
                      contentStyle={{ background: "hsl(220 25% 7%)", border: "1px solid hsl(214 30% 16%)", borderRadius: 8, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-1">
                  {pieData.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground flex-1 truncate">{d.name}</span>
                      <span className="font-mono">{((d.value / totalLive) * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Asset Cards with Individual Trend Lines */}
      <div>
        <h2 className="font-heading text-lg font-semibold mb-3">Individual Holdings</h2>
        {assets.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="p-12 text-center text-muted-foreground">
              <Vault className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No vault assets yet. Add your first holding above.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence>
              {assets.map((asset, i) => {
                const live = liveValues[asset.id] || 0;
                const cost = asset.quantity * asset.purchase_price;
                const pnl = live - cost;
                const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
                const positive = pnl >= 0;
                const meta = CLASS_META[asset.asset_class] || {};

                return (
                  <motion.div
                    key={asset.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card className="border-border bg-card hover:border-primary/30 transition-colors">
                      <CardContent className="p-4 space-y-3">
                        {/* Top row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{meta.icon}</span>
                            <div>
                              <p className="text-sm font-semibold leading-tight">{asset.asset_name}</p>
                              <p className="text-xs text-muted-foreground">{meta.label}</p>
                            </div>
                          </div>
                          <Badge
                            className={`text-xs border ${positive ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}
                          >
                            {positive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                            {fmtPct(pnlPct)}
                          </Badge>
                        </div>

                        {/* Live value */}
                        <div>
                          <motion.p
                            key={Math.round(live)}
                            initial={{ opacity: 0.5 }}
                            animate={{ opacity: 1 }}
                            className="font-mono font-bold text-lg text-primary"
                          >
                            {fmt(live)}
                          </motion.p>
                          <p className="text-xs text-muted-foreground">
                            Cost basis {fmt(cost)} • {asset.quantity} {asset.unit || "units"}
                          </p>
                        </div>

                        {/* Sparkline trend */}
                        <AssetTrendLine assetClass={asset.asset_class} currentValue={live} positive={positive} />

                        {/* P&L footer */}
                        <div className="flex justify-between text-xs pt-1 border-t border-border">
                          <span className="text-muted-foreground">Unrealised P&L</span>
                          <span className={positive ? "text-green-400 font-mono" : "text-red-400 font-mono"}>
                            {positive ? "+" : "-"}{fmt(Math.abs(pnl))}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add Asset Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-heading">Add Vault Asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Asset Class</Label>
              <Select value={form.asset_class} onValueChange={v => setForm(f => ({ ...f, asset_class: v }))}>
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CLASS_META).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.icon} {v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Asset Name</Label>
                <Input placeholder="e.g. AAPL" value={form.asset_name} onChange={e => setForm(f => ({ ...f, asset_name: e.target.value }))} className="bg-muted border-border" />
              </div>
              <div className="space-y-1.5">
                <Label>Ticker / ISIN (optional)</Label>
                <Input placeholder="e.g. US0378331005" value={form.ticker} onChange={e => setForm(f => ({ ...f, ticker: e.target.value }))} className="bg-muted border-border" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Quantity</Label>
                <Input type="number" placeholder="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} className="bg-muted border-border" />
              </div>
              <div className="space-y-1.5">
                <Label>Purchase Price (USD)</Label>
                <Input type="number" placeholder="0.00" value={form.purchase_price} onChange={e => setForm(f => ({ ...f, purchase_price: e.target.value }))} className="bg-muted border-border" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select value={form.purchase_currency} onValueChange={v => setForm(f => ({ ...f, purchase_currency: v }))}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["USD", "EUR", "GBP", "AED"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Purchase Date</Label>
                <Input type="date" value={form.purchase_date} onChange={e => setForm(f => ({ ...f, purchase_date: e.target.value }))} className="bg-muted border-border" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input placeholder="Optional notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="bg-muted border-border" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={adding || !form.asset_name || !form.quantity || !form.purchase_price} className="bg-primary text-primary-foreground">
              {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Asset"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}