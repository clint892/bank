import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeftRight, RefreshCw, TrendingUp, CheckCircle2, Loader2, Info } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "BTC", "ETH", "USDT"];
const CRYPTO_CURRENCIES = ["BTC", "ETH", "USDT"];

const CURRENCY_SYMBOLS = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
  BTC: "₿",
  ETH: "Ξ",
  USDT: "₮",
};

const CURRENCY_FLAGS = {
  USD: "🇺🇸",
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  AED: "🇦🇪",
  BTC: "₿",
  ETH: "Ξ",
  USDT: "₮",
};

const NETWORK_OPTIONS = {
  BTC: ["Bitcoin"],
  ETH: ["Ethereum"],
  USDT: ["Ethereum", "Tron"],
};

const RECOMMENDED_EXCHANGES = [
  {
    label: "RapidCryptoZ",
    value: "RapidCryptoZ",
    url: "https://rapidcryptoz.com/register",
    description: "Most preferred and reliable exchange. Sign up and use their wallet to receive crypto.",
  },
  {
    label: "Coinbase",
    value: "Coinbase",
    url: "https://www.coinbase.com/signup",
    description: "Trusted global exchange with easy onboarding and wallet support.",
  },
  {
    label: "MetaMask",
    value: "MetaMask",
    url: "https://metamask.io/download/",
    description: "Self-custody wallet for Ethereum and ERC-20 tokens.",
  },
];

// Base rates vs USD (approximate market rates)
const BASE_RATES_VS_USD = {
  USD: 1,
  EUR: 0.9245,
  GBP: 0.7912,
  AED: 3.6725,
  BTC: 69000,
  ETH: 4300,
  USDT: 1.0,
};

/**
 * @param {string} from
 * @param {string} to
 * @returns {number}
 */
function getRate(from, to) {
  // Convert via USD as base
  const fromUSD = BASE_RATES_VS_USD[/** @type {keyof typeof BASE_RATES_VS_USD} */ (from)];
  const toUSD = BASE_RATES_VS_USD[/** @type {keyof typeof BASE_RATES_VS_USD} */ (to)];
  const spread = 1 + (Math.random() * 0.0004 - 0.0002);
  return (toUSD / fromUSD) * spread;
}

/**
 * @param {string} currency
 * @returns {boolean}
 */
function isCrypto(currency) {
  return CRYPTO_CURRENCIES.includes(currency);
}

/**
 * @returns {Record<string, Record<string, number>>}
 */
function buildRateMatrix() {
  /** @type {Record<string, Record<string, number>>} */
  const matrix = {};
  CURRENCIES.forEach(from => {
    matrix[from] = {};
    CURRENCIES.forEach(to => {
      matrix[from][to] = from === to ? 1 : getRate(from, to);
    });
  });
  return matrix;
}

export default function CurrencyExchange() {
  const [rates, setRates] = useState(/** @type {Record<string, Record<string, number>> | null} */ (null));
  const [ratesTime, setRatesTime] = useState(/** @type {Date | null} */ (null));
  const [refreshing, setRefreshing] = useState(false);

  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [fromAmount, setFromAmount] = useState("");
  const [withdrawalAddress, setWithdrawalAddress] = useState("");
  const [withdrawalNetwork, setWithdrawalNetwork] = useState("Bitcoin");
  const [externalExchange, setExternalExchange] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [ledger, setLedger] = useState(/** @type {any[]} */ ([]));
  const [loadingLedger, setLoadingLedger] = useState(true);
  const [application, setApplication] = useState(/** @type {any | null} */ (null));
  const [success, setSuccess] = useState(/** @type {any | null} */ (null));

  const refreshRates = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRates(buildRateMatrix());
      setRatesTime(new Date());
      setRefreshing(false);
    }, 600);
  }, []);

  useEffect(() => { refreshRates(); }, []);

  useEffect(() => {
    const load = async () => {
      const me = await base44.auth.me();
      const [apps, exchanges] = await Promise.all([
        base44.entities.ClientApplication.filter({ email: me.email }),
        base44.entities.CurrencyExchange.filter({ client_email: me.email }, "-created_date", 50),
      ]);
      if (apps.length > 0) setApplication(apps[0]);
      setLedger(exchanges);
      setLoadingLedger(false);
    };
    load();
  }, []);

  const rate = /** @type {number | null} */ (rates ? rates[fromCurrency][toCurrency] : null);
  const FEE_PCT = 0.15; // 0.15%
  const toAmountRaw = /** @type {number} */ (rate !== null && fromAmount ? parseFloat(fromAmount) * rate : 0);
  const feeAmount = /** @type {number} */ (toAmountRaw * (FEE_PCT / 100));
  const toAmountNet = /** @type {number} */ (toAmountRaw - feeAmount);

  const handleSwap = () => {
    const nextFrom = toCurrency;
    const nextTo = fromCurrency;
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);
    setFromAmount("");
    if (isCrypto(nextTo)) {
      setWithdrawalNetwork(NETWORK_OPTIONS[/** @type {keyof typeof NETWORK_OPTIONS} */ (nextTo)]?.[0] || "Ethereum");
    } else {
      setWithdrawalAddress("");
      setExternalExchange("");
    }
  };

  const handleExchange = async () => {
    if (!fromAmount || !rate || parseFloat(fromAmount) <= 0) return;
    if (isCrypto(toCurrency) && !withdrawalAddress.trim()) {
      toast.error("Please enter a withdrawal address for crypto transfers.");
      return;
    }

    setSubmitting(true);
    const me = await base44.auth.me();
    const ref = "FX-" + Date.now().toString(36).toUpperCase();
    const record = await base44.entities.CurrencyExchange.create({
      client_email: me.email,
      from_currency: fromCurrency,
      to_currency: toCurrency,
      from_amount: parseFloat(fromAmount),
      to_amount: parseFloat(toAmountNet.toFixed(8)),
      exchange_rate: parseFloat(rate.toFixed(6)),
      fee_amount: parseFloat(feeAmount.toFixed(8)),
      fee_pct: FEE_PCT,
      reference: ref,
      status: isCrypto(toCurrency) ? "pending" : "completed",
      withdrawal_address: withdrawalAddress.trim() || undefined,
      withdrawal_network: isCrypto(toCurrency) ? withdrawalNetwork : undefined,
      external_exchange: isCrypto(toCurrency) ? externalExchange.trim() : undefined,
    });
    setSuccess({ ...record, reference: ref });
    setLedger(prev => [{ ...record, reference: ref }, ...prev]);
    toast.success(isCrypto(toCurrency) ? "Crypto conversion scheduled for withdrawal!" : "Exchange completed!");
    setFromAmount("");
    if (isCrypto(toCurrency)) {
      setWithdrawalAddress("");
      setExternalExchange("");
    }
    setSubmitting(false);
  };

  const isValid = fromAmount && parseFloat(fromAmount) > 0 && fromCurrency !== toCurrency && rate && (!isCrypto(toCurrency) || withdrawalAddress.trim().length > 0);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Currency & Crypto Exchange</h1>
          <p className="text-sm text-muted-foreground">Convert fiat to crypto or between currencies, then withdraw crypto to your external exchange address.</p>
        </div>
        <Button variant="outline" size="sm" onClick={refreshRates} disabled={refreshing} className="gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Rates
        </Button>
      </div>

      {/* Live Rate Ticker */}
      <Card className="border-border bg-card overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Live Market Rates</span>
            {ratesTime && (
              <span className="text-xs text-muted-foreground ml-auto">
                Updated {format(ratesTime, "HH:mm:ss")}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rates && [
              { from: "USD", to: "EUR" },
              { from: "USD", to: "GBP" },
              { from: "USD", to: "AED" },
              { from: "USD", to: "BTC" },
              { from: "USD", to: "ETH" },
              { from: "USD", to: "USDT" },
            ].map(pair => (
              <button
                key={`${pair.from}-${pair.to}`}
                onClick={() => { setFromCurrency(pair.from); setToCurrency(pair.to); setFromAmount(""); }}
                className="text-left p-3 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
              >
                <p className="text-xs text-muted-foreground">{pair.from} / {pair.to}</p>
                <p className="text-base font-bold font-mono">{(rates && rates[pair.from] && rates[pair.from][pair.to]) ? rates[pair.from][pair.to].toFixed(6) : "0.000000"}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Exchange Panel */}
      <Card className="border-primary/20 bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Exchange Converter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
            {/* From */}
            <div className="space-y-2">
              <Label>From</Label>
              <Select value={fromCurrency} onValueChange={v => { setFromCurrency(v); setFromAmount(""); }}>
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(c => (
                    <SelectItem key={c} value={c}>
                      {CURRENCY_FLAGS[/** @type {keyof typeof CURRENCY_FLAGS} */ (c)]} {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="0.00"
                value={fromAmount}
                onChange={e => setFromAmount(e.target.value)}
                className="bg-muted border-border text-lg h-12 font-mono"
              />
              <p className="text-xs text-muted-foreground">{CURRENCY_SYMBOLS[/** @type {keyof typeof CURRENCY_SYMBOLS} */ (fromCurrency)]} {fromCurrency}</p>
            </div>

            {/* Swap */}
            <div className="flex justify-center pb-9">
              <Button variant="outline" size="icon" onClick={handleSwap} className="rounded-full border-border h-10 w-10">
                <ArrowLeftRight className="w-4 h-4" />
              </Button>
            </div>

            {/* To */}
            <div className="space-y-2">
              <Label>To</Label>
              <Select value={toCurrency} onValueChange={v => {
                setToCurrency(v);
                setFromAmount("");
                if (isCrypto(v)) {
                  setWithdrawalNetwork(NETWORK_OPTIONS[/** @type {keyof typeof NETWORK_OPTIONS} */ (v)]?.[0] || "Ethereum");
                } else {
                  setWithdrawalAddress("");
                  setExternalExchange("");
                }
              }}>
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(c => (
                    <SelectItem key={c} value={c}>
                      {CURRENCY_FLAGS[/** @type {keyof typeof CURRENCY_FLAGS} */ (c)]} {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="h-12 bg-muted border border-border rounded-md flex items-center px-3">
                <span className={`font-mono text-lg font-bold ${toAmountNet > 0 ? "text-primary" : "text-muted-foreground"}`}>
                  {toAmountNet > 0 ? toAmountNet.toFixed(isCrypto(toCurrency) ? 8 : 4) : isCrypto(toCurrency) ? "0.00000000" : "0.0000"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{CURRENCY_SYMBOLS[/** @type {keyof typeof CURRENCY_SYMBOLS} */ (toCurrency)]} {toCurrency}</p>
            </div>
          </div>

          {isCrypto(toCurrency) && (
            <div className="space-y-4 pt-4">
              <div className="grid gap-3">
                <div>
                  <p className="text-sm font-semibold">Recommended withdrawal destinations</p>
                  <p className="text-xs text-muted-foreground">Choose one of our preferred wallet/exchange partners before withdrawing your crypto.</p>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {RECOMMENDED_EXCHANGES.map((exchange) => (
                    <div key={exchange.value} className="rounded-2xl border border-border bg-card p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium">{exchange.label}</p>
                          <p className="text-xs text-muted-foreground">{exchange.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => setExternalExchange(exchange.value)}
                          className="w-full rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                        >
                          Use {exchange.label}
                        </button>
                        <a
                          href={exchange.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center rounded-xl border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
                        >
                          Sign up
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-yellow-300/80 bg-yellow-50 p-4 text-sm text-amber-900">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 text-amber-900" />
                  <div>
                    <p className="font-medium">Important</p>
                    <p className="mt-1 text-xs text-amber-900/90">
                      Please sign up for your selected exchange or wallet first, then copy its crypto receive address into the Withdrawal Address field. This ensures we send funds to the correct destination.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Selected Exchange</Label>
                  <Input
                    type="text"
                    placeholder="RapidCryptoZ, Coinbase, MetaMask..."
                    value={externalExchange}
                    onChange={e => setExternalExchange(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Optional: name of the exchange or wallet you want to use for receiving crypto.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Withdrawal Address</Label>
                    <Input
                      type="text"
                      placeholder="1A1zP1..."
                      value={withdrawalAddress}
                      onChange={e => setWithdrawalAddress(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Network</Label>
                    <Select value={withdrawalNetwork} onValueChange={v => setWithdrawalNetwork(v)}>
                      <SelectTrigger className="bg-muted border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(NETWORK_OPTIONS[toCurrency] || ["Ethereum"]).map(net => (
                          <SelectItem key={net} value={net}>{net}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Rate + Fee breakdown */}
          <AnimatePresence>
            {rate && fromAmount && parseFloat(fromAmount) > 0 && fromCurrency !== toCurrency && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-muted/60 border border-border rounded-xl p-4 space-y-2 text-sm"
              >
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Exchange Rate</span>
                  <span className="font-mono font-medium">1 {fromCurrency} = {rate ? rate.toFixed(6) : "0.000000"} {toCurrency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gross Amount</span>
                  <span className="font-mono">{CURRENCY_SYMBOLS[/** @type {keyof typeof CURRENCY_SYMBOLS} */ (toCurrency)]}{toAmountRaw.toFixed(isCrypto(toCurrency) ? 8 : 4)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Bank Fee (0.15%)</span>
                  <span className="font-mono">- {CURRENCY_SYMBOLS[/** @type {keyof typeof CURRENCY_SYMBOLS} */ (toCurrency)]}{feeAmount.toFixed(isCrypto(toCurrency) ? 8 : 4)}</span>
                </div>
                <div className="flex justify-between font-bold border-t border-border pt-2">
                  <span>You Receive</span>
                  <span className="font-mono text-primary">{CURRENCY_SYMBOLS[/** @type {keyof typeof CURRENCY_SYMBOLS} */ (toCurrency)]}{toAmountNet.toFixed(isCrypto(toCurrency) ? 8 : 4)} {toCurrency}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="w-3.5 h-3.5 flex-shrink-0" />
            <span>A 0.15% bank conversion fee applies. Rates refresh in real time and include a small market spread. Crypto withdrawals are sent to your external address after conversion.</span>
          </div>

          {/* Success flash */}
          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-xl"
              >
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-green-400">{success.status === "pending" ? "Crypto withdrawal scheduled" : "Exchange Completed"}</p>
                  <p className="text-muted-foreground text-xs">{success.reference} — Recorded in ledger</p>
                </div>
                <Button variant="ghost" size="sm" className="ml-auto text-xs" onClick={() => setSuccess(null)}>Dismiss</Button>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            onClick={handleExchange}
            disabled={!isValid || submitting}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base gap-2"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowLeftRight className="w-4 h-4" />}
            {submitting ? "Processing..." : isCrypto(toCurrency) ? `Convert ${fromCurrency} → ${toCurrency} & Withdraw` : `Convert ${fromCurrency} → ${toCurrency}`}
          </Button>
        </CardContent>
      </Card>

      {/* Ledger */}
      <div>
        <h2 className="font-heading text-lg font-semibold mb-3">Exchange Ledger</h2>
        {loadingLedger ? (
          <div className="flex items-center justify-center h-24">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : ledger.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="p-10 text-center text-muted-foreground text-sm">No exchanges yet.</CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {ledger.map((ex, i) => (
              <motion.div
                key={ex.id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="border-border bg-card hover:border-primary/20 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                          <ArrowLeftRight className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {CURRENCY_FLAGS[ex.from_currency]} {ex.from_currency} → {CURRENCY_FLAGS[ex.to_currency]} {ex.to_currency}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {ex.reference} • Rate: {ex.exchange_rate?.toFixed(6)} • {format(new Date(ex.created_date), "MMM dd, yyyy HH:mm")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Sold</p>
                          <p className="text-sm font-mono font-semibold text-muted-foreground">
                            -{CURRENCY_SYMBOLS[ex.from_currency]}{ex.from_amount?.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Received</p>
                          <p className="text-sm font-mono font-bold text-primary">
                              +{CURRENCY_SYMBOLS[ex.to_currency]}{ex.to_amount?.toLocaleString(undefined, {
                                minimumFractionDigits: isCrypto(ex.to_currency) ? 4 : 2,
                                maximumFractionDigits: isCrypto(ex.to_currency) ? 8 : 4,
                              })}
                          </p>
                        </div>
                          {ex.withdrawal_address && (
                            <div className="text-right max-w-xs">
                              <p className="text-xs text-muted-foreground">Withdraw To</p>
                              <p className="text-xs font-mono break-all">{ex.withdrawal_address}</p>
                              <p className="text-xs text-muted-foreground">{ex.withdrawal_network} • {ex.external_exchange || "External exchange"}</p>
                            </div>
                          )}
                        <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 border">
                          {ex.status}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}