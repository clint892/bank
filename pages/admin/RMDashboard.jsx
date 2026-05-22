import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Search, UserCheck, Users, TrendingUp, Star, ChevronRight, Bell, Send, DollarSign, FileText, MessageSquare, Activity } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const RELATIONSHIP_MANAGERS = [
  "Jonathan H. Carrington III",
  "Sophia L. Whitmore",
  "Marcus A. Delacroix",
  "Isabella R. Fontaine",
  "Theodore W. Ashworth",
];

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  approved: "bg-green-500/10 text-green-500 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  restricted: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

export default function RMDashboard() {
  const [clients, setClients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRM, setSelectedRM] = useState("all");
  const [selected, setSelected] = useState(null);
  const [assigning, setAssigning] = useState(false);
  const [notifyDialog, setNotifyDialog] = useState(false);
  const [notifyClient, setNotifyClient] = useState(null);
  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyBody, setNotifyBody] = useState("");
  const [sending, setSending] = useState(false);

  const load = async () => {
    const [apps, txns, msgs] = await Promise.all([
      base44.entities.ClientApplication.list("-created_date"),
      base44.entities.Transaction.list("-created_date", 50),
      base44.entities.Message.list("-created_date", 50),
    ]);
    setClients(apps);
    setTransactions(txns);
    setMessages(msgs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const assignRM = async (clientId, rm) => {
    setAssigning(true);
    await base44.entities.ClientApplication.update(clientId, { relationship_manager: rm });
    // Notify client
    const client = clients.find(c => c.id === clientId);
    if (client) {
      await base44.entities.Notification.create({
        recipient_email: client.email,
        recipient_role: "client",
        type: "rm_assigned",
        title: "Relationship Manager Assigned",
        body: `${rm} has been assigned as your dedicated Relationship Manager.`,
        link: "/dashboard",
      });
    }
    toast.success(`Assigned to ${rm}`);
    await load();
    setSelected(prev => prev ? { ...prev, relationship_manager: rm } : null);
    setAssigning(false);
  };

  const sendNotification = async () => {
    if (!notifyTitle.trim() || !notifyBody.trim() || !notifyClient) return;
    setSending(true);
    await base44.entities.Notification.create({
      recipient_email: notifyClient.email,
      recipient_role: "client",
      type: "application_status",
      title: notifyTitle,
      body: notifyBody,
      link: "/dashboard",
    });
    toast.success("Notification sent to client.");
    setNotifyDialog(false);
    setNotifyTitle("");
    setNotifyBody("");
    setNotifyClient(null);
    setSending(false);
  };

  const filtered = clients.filter(c => {
    const matchSearch = !search ||
      c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase());
    const matchRM = selectedRM === "all" || c.relationship_manager === selectedRM;
    return matchSearch && matchRM;
  });

  const rmStats = RELATIONSHIP_MANAGERS.map(rm => ({
    name: rm,
    count: clients.filter(c => c.relationship_manager === rm).length,
    approved: clients.filter(c => c.relationship_manager === rm && c.status === "approved").length,
    totalBalance: clients
      .filter(c => c.relationship_manager === rm)
      .reduce((sum, c) => sum + (c.balance || 0), 0),
  }));

  const unassigned = clients.filter(c => !c.relationship_manager).length;

  const getClientActivity = (email) => ({
    txns: transactions.filter(t => t.client_email === email).length,
    msgs: messages.filter(m => m.client_email === email).length,
    lastTxn: transactions.filter(t => t.client_email === email)[0],
  });

  const formatCurrency = (v, currency = "USD") => {
    if (!v) return "—";
    return new Intl.NumberFormat("en-US", { style: "currency", currency, notation: "compact", maximumFractionDigits: 1 }).format(v);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl font-bold">RM Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage client-RM portfolios and send notifications</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => { setNotifyClient(null); setNotifyDialog(true); }}>
          <Bell className="w-4 h-4" /> Send Notification
        </Button>
      </div>

      {/* RM Portfolio Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {rmStats.map((rm, i) => (
          <Card
            key={i}
            className={`border-border bg-card cursor-pointer transition-all hover:border-primary/30 ${selectedRM === rm.name ? "border-primary/50 bg-primary/5" : ""}`}
            onClick={() => setSelectedRM(selectedRM === rm.name ? "all" : rm.name)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <UserCheck className="w-4 h-4 text-primary" />
                </div>
                <Badge className="bg-muted text-muted-foreground text-xs">{rm.approved} approved</Badge>
              </div>
              <p className="font-semibold text-sm">{rm.name}</p>
              <div className="flex items-end justify-between mt-2">
                <div>
                  <p className="text-2xl font-bold">{rm.count}</p>
                  <p className="text-xs text-muted-foreground">clients</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary">{formatCurrency(rm.totalBalance)}</p>
                  <p className="text-xs text-muted-foreground">AUM</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        <Card
          className={`cursor-pointer transition-all ${selectedRM === "unassigned" ? "border-yellow-500/50 bg-yellow-500/5" : "border-yellow-500/20 bg-yellow-500/5 hover:border-yellow-500/40"}`}
          onClick={() => setSelectedRM(selectedRM === "unassigned" ? "all" : "unassigned")}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Users className="w-4 h-4 text-yellow-500" />
              </div>
              <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 border text-xs">action needed</Badge>
            </div>
            <p className="font-semibold text-sm text-yellow-500">Unassigned</p>
            <p className="text-2xl font-bold mt-2">{unassigned}</p>
            <p className="text-xs text-muted-foreground">clients without RM</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..." className="pl-9 bg-card border-border" />
        </div>
        <Select value={selectedRM} onValueChange={setSelectedRM}>
          <SelectTrigger className="w-56 bg-card border-border"><SelectValue placeholder="Filter by RM" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Clients</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {RELATIONSHIP_MANAGERS.map(rm => <SelectItem key={rm} value={rm}>{rm}</SelectItem>)}
          </SelectContent>
        </Select>
        {selectedRM !== "all" && <Button variant="outline" size="sm" onClick={() => setSelectedRM("all")}>Clear</Button>}
      </div>

      {/* Client List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <Card className="border-border bg-card">
            <CardContent className="p-10 text-center text-muted-foreground text-sm">No clients found.</CardContent>
          </Card>
        )}
        {filtered.map(client => {
          const activity = getClientActivity(client.email);
          return (
            <Card key={client.id} className="border-border bg-card hover:border-primary/20 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer" onClick={() => setSelected(client)}>
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {client.full_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm">{client.full_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{client.email}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Activity className="w-3 h-3" />{activity.txns} txns
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />{activity.msgs} msgs
                        </span>
                        {client.balance > 0 && (
                          <span className="text-xs text-primary font-medium">
                            {formatCurrency(client.balance, client.preferred_currency || "USD")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${statusColors[client.status]} border text-xs`}>{client.status?.replace("_", " ")}</Badge>
                    {client.relationship_manager ? (
                      <Badge className="bg-primary/10 text-primary border-primary/20 border text-xs flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" />{client.relationship_manager.split(" ").slice(0, 2).join(" ")}
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 border text-xs">Unassigned</Badge>
                    )}
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1"
                      onClick={() => { setNotifyClient(client); setNotifyDialog(true); }}>
                      <Bell className="w-3 h-3" /> Notify
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setSelected(client)}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* RM Assignment Dialog */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading">Assign Relationship Manager</DialogTitle>
              </DialogHeader>
              <div className="space-y-5">
                <div className="bg-muted rounded-xl p-4 space-y-2">
                  <p className="font-semibold">{selected.full_name}</p>
                  <p className="text-xs text-muted-foreground">{selected.email}</p>
                  <div className="flex gap-2 flex-wrap">
                    <Badge className={`${statusColors[selected.status]} border text-xs`}>{selected.status?.replace("_", " ")}</Badge>
                    {selected.balance > 0 && (
                      <Badge className="bg-primary/10 text-primary border text-xs">
                        {formatCurrency(selected.balance, selected.preferred_currency || "USD")}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Assign to</Label>
                  <div className="space-y-2">
                    {RELATIONSHIP_MANAGERS.map(rm => (
                      <button
                        key={rm}
                        disabled={assigning}
                        onClick={() => assignRM(selected.id, rm)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                          selected.relationship_manager === rm
                            ? "bg-primary/10 border-primary/30 text-primary"
                            : "bg-muted border-border text-foreground hover:border-primary/20"
                        }`}
                      >
                        <span className="flex items-center gap-2"><UserCheck className="w-4 h-4" />{rm}</span>
                        {selected.relationship_manager === rm && <Star className="w-3.5 h-3.5 fill-primary" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Notification Dialog */}
      <Dialog open={notifyDialog} onOpenChange={setNotifyDialog}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-heading">Send Notification</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!notifyClient && (
              <div className="space-y-2">
                <Label>Select Client</Label>
                <Select onValueChange={email => setNotifyClient(clients.find(c => c.email === email))}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue placeholder="Choose client..." /></SelectTrigger>
                  <SelectContent>
                    {clients.filter(c => c.status === "approved").map(c => (
                      <SelectItem key={c.id} value={c.email}>{c.full_name} ({c.email})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {notifyClient && (
              <div className="bg-muted rounded-lg px-4 py-2 text-sm">
                <span className="font-medium">{notifyClient.full_name}</span>
                <span className="text-muted-foreground ml-2">{notifyClient.email}</span>
              </div>
            )}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={notifyTitle} onChange={e => setNotifyTitle(e.target.value)} placeholder="Notification title" className="bg-muted border-border" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea value={notifyBody} onChange={e => setNotifyBody(e.target.value)} placeholder="Notification message..." rows={3} className="bg-muted border-border" />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => { setNotifyDialog(false); setNotifyClient(null); setNotifyTitle(""); setNotifyBody(""); }} className="flex-1">Cancel</Button>
              <Button
                onClick={sendNotification}
                disabled={sending || !notifyTitle.trim() || !notifyBody.trim() || !notifyClient}
                className="flex-1 bg-primary text-primary-foreground gap-2"
              >
                <Send className="w-4 h-4" /> {sending ? "Sending..." : "Send"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}