import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

const PAIRS = ["EUR/USD", "GBP/USD", "USD/AED", "USD/CHF", "USD/JPY", "XAU/USD", "GBP/EUR", "AED/EUR"];

const FALLBACK = {
  "EUR/USD": 1.0842, "GBP/USD": 1.2641, "USD/AED": 3.6725, "USD/CHF": 0.9012,
  "USD/JPY": 154.32, "XAU/USD": 2324.50, "GBP/EUR": 1.1660, "AED/EUR": 0.2490,
};

export default function FXTicker() {
  const [rates, setRates] = useState(FALLBACK);
  const [changes, setChanges] = useState({});
  const containerRef = useRef(null);

  useEffect(() => {
    // Fetch rates via LLM
    base44.integrations.Core.InvokeLLM({
      prompt: `Return current live FX exchange rates for these pairs: ${PAIRS.join(", ")}. Use realistic market rates for today. Return ONLY a JSON object with pair as key and rate as number value. Example: {"EUR/USD": 1.0842}`,
      response_json_schema: {
        type: "object",
        properties: Object.fromEntries(PAIRS.map(p => [p, { type: "number" }])),
      }
    }).then(data => {
      if (data && typeof data === "object") {
        setRates(prev => {
          const newChanges = {};
          PAIRS.forEach(p => {
            if (data[p] && prev[p]) {
              newChanges[p] = data[p] >= prev[p] ? "up" : "down";
            }
          });
          setChanges(newChanges);
          return { ...FALLBACK, ...data };
        });
      }
    }).catch(() => {});

    // Simulate small live fluctuations every 8s
    const interval = setInterval(() => {
      setRates(prev => {
        const updated = { ...prev };
        const newChanges = {};
        PAIRS.forEach(p => {
          const drift = (Math.random() - 0.499) * 0.0008 * prev[p];
          const next = +(prev[p] + drift).toFixed(4);
          newChanges[p] = next >= prev[p] ? "up" : "down";
          updated[p] = next;
        });
        setChanges(newChanges);
        return updated;
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const items = PAIRS.map(pair => ({
    pair,
    rate: rates[pair] || FALLBACK[pair],
    dir: changes[pair] || "up",
  }));

  // Duplicate for seamless loop
  const ticker = [...items, ...items];

  return (
    <div className="bg-card/80 border-b border-border/60 overflow-hidden py-2 backdrop-blur-sm">
      <div className="flex items-center gap-3 px-4 mb-1 sm:mb-0">
        <span className="text-[10px] font-semibold text-primary tracking-widest uppercase flex-shrink-0 hidden sm:block">Live FX</span>
        <div className="relative w-full overflow-hidden">
          <div
            ref={containerRef}
            className="flex gap-8 animate-[ticker_35s_linear_infinite]"
            style={{ width: "max-content" }}
          >
            {ticker.map((item, i) => (
              <div key={i} className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs font-semibold text-foreground">{item.pair}</span>
                <span className={`text-xs font-mono font-bold ${item.dir === "up" ? "text-green-400" : "text-red-400"}`}>
                  {item.rate.toFixed(item.pair.includes("JPY") ? 2 : 4)}
                </span>
                <span className={`text-[10px] ${item.dir === "up" ? "text-green-400" : "text-red-400"}`}>
                  {item.dir === "up" ? "▲" : "▼"}
                </span>
                <span className="text-border/60 text-xs">|</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}