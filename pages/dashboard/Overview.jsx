import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet, CreditCard, Clock, Shield, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import NetWorthWidget from "@/components/dashboard/NetWorthWidget";
import BalanceChart from "@/components/dashboard/BalanceChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import PortfolioSummary from "@/components/dashboard/PortfolioSummary";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  restricted: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

const statusIcons = {
  pending: Clock,
  under_review: Shield,
  approved: CheckCircle2,
  rejected: AlertTriangle,
  restricted: AlertTriangle,
};

export default function Overview() {
  const [application, setApplication] = useState(null);
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [assets, setAssets] = useState([]);
  const [skrs, setSkrs] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const load = async () => {
    setLoading(true);
    const me = await base44.auth.me();
    setUser(me);
    const [apps, txns, assetList, skrList, escrowList] = await Promise.all([
      base44.entities.ClientApplication.filter({ email: me.email }),
      base44.entities.Transaction.filter({ client_email: me.email }),
      base44.entities.VaultAsset.filter({ client_email: me.email }),
      base44.entities.SKRDocument.filter({ client_email: me.email }),
      base44.entities.EscrowAccount.filter({ client_email: me.email }),
    ]);
    if (apps.length > 0) setApplication(apps[0]);
    setTransactions(txns);
    setAssets(assetList);
    setSkrs(skrList);
    setEscrows(escrowList);
    setLastRefresh(new Date());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-16">
        <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="font-heading text-2xl font-bold mb-2">No Application Found</h2>
        <p className="text-muted-foreground mb-4">You haven't submitted an account application yet.</p>
        <a href="/register" className="text-primary hover:underline">Apply Now →</a>
      </div>
    );
  }

  const status = application.status || "pending";
  const StatusIcon = statusIcons[status] || Clock;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl font-bold">Welcome back, {application.full_name?.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">Your account overview at Aurexis Private Bank</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors mt-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {lastRefresh ? `Updated ${lastRefresh.toLocaleTimeString()}` : "Refresh"}
        </button>
      </div>

      {/* Status Banner */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-border bg-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${statusColors[status]?.split(" ")[0]}`}>
                  <StatusIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Account Status</p>
                  <Badge className={`${statusColors[status]} border mt-1`}>
                    {status.replace("_", " ").toUpperCase()}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-6 text-right">
                <div>
                  <p className="text-xs text-muted-foreground">Account Number</p>
                  <p className="font-mono text-sm font-medium">{application.account_number || "Pending"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">SWIFT</p>
                  <p className="font-mono text-sm font-medium">AURXGB2LXXX</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Relationship Manager</p>
                  <p className="text-sm font-medium">{application.relationship_manager || "Being Assigned"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key metrics */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-2">
              <Wallet className="w-3.5 h-3.5" /> Cash Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-heading font-bold">
              {application.preferred_currency || "USD"} {(application.balance || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{application.preferred_currency} primary account</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-2">
              <CreditCard className="w-3.5 h-3.5" /> Account Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-heading font-bold capitalize">{application.account_type || "N/A"}</div>
            <p className="text-xs text-muted-foreground mt-1">Risk: <span className="capitalize">{application.risk_score || "medium"}</span></p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-heading font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {transactions.filter(t => t.status === "pending").length} pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Balance Chart */}
      <BalanceChart
        balance={application.balance || 0}
        currency={application.preferred_currency || "USD"}
        transactions={transactions}
      />

      {/* Portfolio Summary + Recent Transactions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <PortfolioSummary assets={assets} skrs={skrs} escrows={escrows} transactions={transactions} />
        <RecentTransactions transactions={transactions} userEmail={user?.email} />
      </div>

      {/* Net Worth Widget */}
      <NetWorthWidget application={application} />

      {/* Document Verification */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base">Document Verification</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { label: "Identity Document", uploaded: !!application.passport_url || !!application.incorporation_cert_url },
              { label: "Proof of Address", uploaded: !!application.proof_of_address_url || !!application.directors_list_url },
              { label: "Source of Funds", uploaded: !!application.source_of_funds_doc_url },
            ].map((doc, i) => (
              <div key={i} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                <span className="text-sm">{doc.label}</span>
                <Badge variant="secondary" className={doc.uploaded ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"}>
                  {doc.uploaded ? "Uploaded" : "Pending"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}