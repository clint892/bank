import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "CHF", "JPY", "CAD", "SGD"];

const CURRENCY_SYMBOLS = {
  USD: "$", EUR: "€", GBP: "£", AED: "د.إ", CHF: "Fr", JPY: "¥", CAD: "CA$", SGD: "S$"
};

export default function CurrencyConverter() {
  const [amount, setAmount] = useState("10000");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Provide current approximate exchange rates relative to USD for these currencies: EUR, GBP, AED, CHF, JPY, CAD, SGD. Return only JSON with currency codes as keys and their rate-per-1-USD as values. Example: {"EUR": 0.92, "GBP": 0.79}`,
        response_json_schema: {
          type: "object",
          properties: {
            EUR: { type: "number" },
            GBP: { type: "number" },
            AED: { type: "number" },
            CHF: { type: "number" },
            JPY: { type: "number" },
            CAD: { type: "number" },
            SGD: { type: "number" }
          }
        }
      });
      setRates({ USD: 1, ...(/** @type {Record<string, number>} */(result)) });
      setLastUpdated(new Date());
    } catch {
      // Fallback rates
      setRates({ USD: 1, EUR: 0.92, GBP: 0.79, AED: 3.67, CHF: 0.90, JPY: 149.5, CAD: 1.36, SGD: 1.34 });
      setLastUpdated(new Date());
    }
    setLoading(false);
  };

  useEffect(() => { fetchRates(); }, []);

  const convert = (val, from, to) => {
    if (!rates || !val) return "";
    const inUSD = parseFloat(val) / rates[from];
    return (inUSD * rates[to]).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const swap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const allConversions = CURRENCIES.filter(c => c !== fromCurrency).map(c => ({
    currency: c,
    value: convert(amount, fromCurrency, c)
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-card border border-border rounded-2xl p-8"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading text-2xl font-bold">Currency Converter</h3>
          <p className="text-muted-foreground text-sm mt-1">Estimate your holdings across major currencies</p>
        </div>
        <button
          onClick={fetchRates}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Loading..."}
        </button>
      </div>

      {/* Main converter */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
        <div className="flex-1 w-full">
          <label className="text-xs text-muted-foreground mb-1 block">Amount</label>
          <div className="flex">
            <select
              value={fromCurrency}
              onChange={e => setFromCurrency(e.target.value)}
              className="bg-muted border border-border rounded-l-md px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="flex-1 bg-muted border border-l-0 border-border rounded-r-md px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter amount"
              min="0"
            />
          </div>
        </div>

        <button
          onClick={swap}
          className="mt-5 p-2 rounded-full border border-border hover:border-primary/50 hover:text-primary transition-all"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="flex-1 w-full">
          <label className="text-xs text-muted-foreground mb-1 block">Converted to</label>
          <div className="flex">
            <select
              value={toCurrency}
              onChange={e => setToCurrency(e.target.value)}
              className="bg-muted border border-border rounded-l-md px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex-1 bg-muted/50 border border-l-0 border-border rounded-r-md px-3 py-2.5 text-sm font-semibold text-primary">
              {loading ? "..." : `${CURRENCY_SYMBOLS[toCurrency]}${convert(amount, fromCurrency, toCurrency)}`}
            </div>
          </div>
        </div>
      </div>

      {/* All currencies grid */}
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
          {amount || "0"} {fromCurrency} equals
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {allConversions.map(({ currency, value }) => (
            <div key={currency} className="bg-muted/40 border border-border/50 rounded-lg px-4 py-3">
              <div className="text-xs text-muted-foreground mb-0.5">{currency}</div>
              <div className="text-sm font-semibold text-foreground">
                {loading ? "..." : `${CURRENCY_SYMBOLS[currency]}${value}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4">
        * Rates are indicative and for estimation purposes only. Contact us for live institutional rates.
      </p>
    </motion.div>
  );
}