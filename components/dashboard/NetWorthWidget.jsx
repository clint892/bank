import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, Loader2 } from "lucide-react";

// Approximate USD conversion rates
const TO_USD = { USD: 1, EUR: 1.082, GBP: 1.264, AED: 0.272 };

const CURRENCY_SYMBOLS = { USD: "$", EUR: "€", GBP: "£", AED: "د.إ" };

// Simulated vault asset classes as % of total balance
const ASSET_CLASS_WEIGHTS = [
  { name: "Cash & Deposits", pct: 0.35, color: "#C9A84C" },
  { name: "Sovereign Bonds", pct: 0.20, color: "#4B7FBF" },
  { name: "Equity Portfolio", pct: 0.18, color: "#3DAA77" },
  { name: "Gold Bullion", pct: 0.14, color: "#D4A017" },
  { name: "Real Estate", pct: 0.08, color: "#8B5CF6" },
  { name: "FX Reserves", pct: 0.05, color: "#EC4899" },
];

const CURRENCY_COLORS = { USD: "#C9A84C", EUR: "#4B7FBF", GBP: "#3DAA77", AED: "#EC4899" };

/**
 * @param {{ active?: boolean; payload?: Array<{ payload: { name: string; value?: number; usd_value?: number; pct_display?: string } }> }} props
 */
const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl text-sm">
      <p className="font-semibold">{d.name}</p>
      <p className="text-primary font-mono">${Number(d.value || d.usd_value).toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
      {d.pct_display && <p className="text-muted-foreground text-xs">{d.pct_display}</p>}
    </div>
  );
};

export default function NetWorthWidget({ application }) {
  const [exchanges, setExchanges] = useState([]);
  const [skrs, setSkrs] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!application?.email) return;
    Promise.all([
      base44.entities.CurrencyExchange.filter({ client_email: application.email }),
      base44.entities.SKRDocument.filter({ client_email: application.email }),
      base44.entities.EscrowAccount.filter({ client_email: application.email }),
    ]).then(([ex, sk, es]) => {
      setExchanges(ex);
      setSkrs(sk);
      setEscrows(es);
      setLoading(false);
    });
  }, [application]);

  if (loading) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="flex items-center justify-center h-48">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </CardContent>
      </Card>
    );
  }

  // --- Build currency balance breakdown ---
  const baseCurrency = application.preferred_currency || "USD";
  const baseBalance = application.balance || 0;
  const baseUSD = baseBalance * TO_USD[baseCurrency];

  // Accumulate net FX positions from exchange ledger
  const fxNet = {};
  exchanges.forEach(ex => {
    fxNet[ex.from_currency] = (fxNet[ex.from_currency] || 0) - (ex.from_amount || 0);
    fxNet[ex.to_currency] = (fxNet[ex.to_currency] || 0) + (ex.to_amount || 0);
  });

  // Currency distribution (base balance + FX)
  const currencyMap = { [baseCurrency]: baseBalance };
  Object.entries(fxNet).forEach(([cur, amt]) => {
    currencyMap[cur] = (currencyMap[cur] || 0) + amt;
  });

  const currencyData = Object.entries(currencyMap)
    .filter(([, v]) => v > 0)
    .map(([cur, amt]) => ({
      name: cur,
      value: amt,
      usd_value: amt * TO_USD[cur],
      color: CURRENCY_COLORS[cur] || "#888",
      /** @type {string | undefined} */ pct_display: undefined,
    }));

  const totalCurrencyUSD = currencyData.reduce((s, d) => s + d.usd_value, 0);
  currencyData.forEach(d => {
    d.pct_display = ((d.usd_value / totalCurrencyUSD) * 100).toFixed(1) + "%";
  });

  // SKR vault value
  const skrUSD = skrs.filter(s => s.status === "issued").reduce((s, r) => s + (r.face_value || 0) * TO_USD[r.currency || "USD"], 0);
  // Escrow value
  const escrowUSD = escrows.filter(e => ["funded", "conditions_met"].includes(e.status)).reduce((s, e) => s + (e.amount || 0) * TO_USD[e.currency || "USD"], 0);

  // Total net worth
  const totalNetWorth = totalCurrencyUSD + skrUSD + escrowUSD;

  // Asset class chart (derived from total)
  const assetData = ASSET_CLASS_WEIGHTS.map(a => ({
    name: a.name,
    usd_value: totalNetWorth * a.pct,
    pct_display: (a.pct * 100).toFixed(0) + "%",
    color: a.color,
  }));

  // Bar chart data
  const barData = [
    { name: "Liquid", value: totalCurrencyUSD, fill: "#C9A84C" },
    { name: "SKR Assets", value: skrUSD, fill: "#4B7FBF" },
    { name: "Escrow", value: escrowUSD, fill: "#3DAA77" },
  ];

  const fmt = (n) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <CardTitle className="text-base">Net Worth Distribution</CardTitle>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total Estimated Net Worth</p>
          <p className="font-mono font-bold text-primary text-lg">{fmt(totalNetWorth)}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Donut — Currency Balances */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Currency Balances</p>
            {currencyData.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No balances</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={currencyData}
                      cx="50%" cy="50%"
                      innerRadius={50} outerRadius={80}
                      paddingAngle={3}
                      dataKey="usd_value"
                    >
                      {currencyData.map((d, i) => (
                        <Cell key={i} fill={d.color} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {currencyData.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                      <span className="font-mono ml-auto">{d.pct_display}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Donut — Asset Classes */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Asset Classes</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={assetData}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  paddingAngle={3}
                  dataKey="usd_value"
                >
                  {assetData.map((d, i) => (
                    <Cell key={i} fill={d.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {assetData.map((d, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-muted-foreground truncate">{d.name}</span>
                  <span className="font-mono ml-auto">{d.pct_display}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar breakdown */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Holdings Breakdown (USD Equivalent)</p>
          <ResponsiveContainer width="100%" height={110}>
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                formatter={(v) => [fmt(v), "USD Value"]}
                contentStyle={{ background: "hsl(220 25% 7%)", border: "1px solid hsl(214 30% 16%)", borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Summary badges */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { label: "Liquid Cash", value: fmt(totalCurrencyUSD), color: "text-primary" },
            { label: "SKR Assets", value: fmt(skrUSD), color: "text-blue-400" },
            { label: "Escrow Held", value: fmt(escrowUSD), color: "text-green-400" },
          ].map((b, i) => (
            <div key={i} className="flex-1 min-w-[120px] bg-muted rounded-xl p-3">
              <p className="text-xs text-muted-foreground">{b.label}</p>
              <p className={`font-mono font-bold text-sm ${b.color}`}>{b.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}