import React, { useMemo } from "react";
import { ResponsiveContainer, AreaChart, Area, Tooltip, YAxis } from "recharts";

function generateTrend(baseValue, volatility, points = 30) {
  const data = [];
  let val = baseValue * (0.82 + Math.random() * 0.1);
  for (let i = 0; i < points; i++) {
    val = val * (1 + (Math.random() - 0.48) * volatility);
    data.push({ v: Math.max(val, baseValue * 0.4) });
  }
  data.push({ v: baseValue });
  return data;
}

const VOLATILITY = {
  gold_bullion: 0.015,
  sovereign_bonds: 0.006,
  equity_portfolio: 0.025,
  cash_deposit: 0.001,
  real_estate: 0.008,
  commodities: 0.022,
};

const COLORS = {
  gold_bullion: "#C9A84C",
  sovereign_bonds: "#4B7FBF",
  equity_portfolio: "#3DAA77",
  cash_deposit: "#8B5CF6",
  real_estate: "#EC4899",
  commodities: "#F97316",
};

export default function AssetTrendLine({ assetClass, currentValue, positive }) {
  const data = useMemo(
    () => generateTrend(currentValue, VOLATILITY[assetClass] || 0.015),
    [assetClass, currentValue]
  );
  const color = positive ? (COLORS[assetClass] || "#C9A84C") : "#EF4444";

  return (
    <ResponsiveContainer width="100%" height={56}>
      <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${assetClass}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis domain={["auto", "auto"]} hide />
        <Tooltip
          content={({ active, payload }) =>
            active && payload?.length ? (
              <div className="bg-card border border-border rounded-lg px-2 py-1 text-xs font-mono">
                ${(/** @type {Array<{value: number}>} */(payload))[0].value.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </div>
            ) : null
          }
        />
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#grad-${assetClass})`}
          dot={false}
          isAnimationActive={true}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}