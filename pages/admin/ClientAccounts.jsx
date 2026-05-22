import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Wallet, User, CreditCard, TrendingUp, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  restricted: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

export default function ClientAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [editBalance, setEditBalance] = useState("");
  const [editAccountNumber, setEditAccountNumber] = useState("");

  const load = async () => {
    const res = await base44.functions.invoke("getAllApplications", {});
    // Only show approved accounts or any with an account number
    const all = res.data.applications || [];
    setAccounts(all);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openEdit = (acc) => {
    setSelected(acc);
    setEditBalance(acc.balance ?? "");
    setEditAccountNumber(acc.account_number ?? "");
  };

  const saveChanges = async () => {
    await base44.entities.ClientApplication.update(selected.id, {
      balance: parseFloat(editBalance) || 0,
      account_number: editAccountNumber,
    });
    toast.success("Account updated");
    setSelected(null);
    await load();
  };

  const filtered = accounts.filter(a =>
    !search ||
    a.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.account_number?.toLowerCase().includes(search.toLowerCase())
  );

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  const approvedCount = accounts.filter(a => a.status === "approved").length;

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Client Accounts</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <User className="w-5 h-5 text-primary" />
            <div>
              <p className="text-2xl font-bold">{accounts.length}</p>
              <p className="text-xs text-muted-foreground">Total Clients</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{approvedCount}</p>
              <p className="text-xs text-muted-foreground">Active Accounts</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card col-span-2">
          <CardContent className="p-4 flex items-center gap-3">
            <Wallet className="w-5 h-5 text-primary" />
            <div>
              <p className="text-2xl font-bold">${totalBalance.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Deposits</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or account number..."
          className="pl-9 bg-card border-border"
        />
      </div>

      {/* Accounts Table */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">All Client Accounts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left px-4 py-3 font-medium">Client</th>
                  <th className="text-left px-4 py-3 font-medium">Account No.</th>
                  <th className="text-left px-4 py-3 font-medium">Currency</th>
                  <th className="text-left px-4 py-3 font-medium">Balance</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-left px-4 py-3 font-medium">Joined</th>
                  <th className="text-left px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(acc => (
                  <tr key={acc.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium">{acc.full_name}</p>
                      <p className="text-xs text-muted-foreground">{acc.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{acc.account_number || <span className="text-muted-foreground italic">—</span>}</td>
                    <td className="px-4 py-3">{acc.preferred_currency || "USD"}</td>
                    <td className="px-4 py-3 font-semibold text-primary">
                      {(acc.balance || 0).toLocaleString()} {acc.preferred_currency || "USD"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`${statusColors[acc.status]} border text-xs`}>
                        {acc.status?.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {format(new Date(acc.created_date), "MMM dd, yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(acc)} className="gap-1 text-xs">
                        <Edit2 className="w-3 h-3" /> Edit
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No accounts found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="bg-card border-border max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Account — {selected.full_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label>Account Number</Label>
                  <Input
                    value={editAccountNumber}
                    onChange={e => setEditAccountNumber(e.target.value)}
                    className="bg-muted border-border font-mono"
                    placeholder="e.g. AUR-XXXX-001"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Balance ({selected.preferred_currency || "USD"})</Label>
                  <Input
                    type="number"
                    value={editBalance}
                    onChange={e => setEditBalance(e.target.value)}
                    className="bg-muted border-border"
                    placeholder="0"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button className="bg-primary text-primary-foreground flex-1" onClick={saveChanges}>Save Changes</Button>
                  <Button variant="outline" className="border-border" onClick={() => setSelected(null)}>Cancel</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}