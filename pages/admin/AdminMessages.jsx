import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, MessageSquare, User, Shield } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState(null);
  const [replyBody, setReplyBody] = useState("");

  const load = async () => {
    const msgs = await base44.entities.Message.list("-created_date");
    setMessages(msgs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const sendReply = async () => {
    if (!replyBody.trim() || !replyTo) return;
    await base44.entities.Message.create({
      client_email: replyTo,
      sender_role: "admin",
      subject: "Re: Compliance Response",
      body: replyBody,
    });
    // Notify client
    await base44.entities.Notification.create({
      recipient_email: replyTo,
      recipient_role: "client",
      type: "new_message",
      title: "New Message from Aurexis",
      body: replyBody.slice(0, 100),
      link: "/dashboard/messages",
    });
    toast.success("Reply sent!");
    setReplyBody("");
    setReplyTo(null);
    await load();
  };

  // Group messages by client
  const grouped = messages.reduce((acc, msg) => {
    if (!acc[msg.client_email]) acc[msg.client_email] = [];
    acc[msg.client_email].push(msg);
    return acc;
  }, {});

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Client Messages</h1>
        <p className="text-sm text-muted-foreground">View and respond to client messages</p>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <Card className="border-border bg-card"><CardContent className="p-12 text-center"><MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground">No messages yet.</p></CardContent></Card>
      ) : (
        Object.entries(grouped).map(([email, msgs]) => (
          <Card key={email} className="border-border bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{email}</CardTitle>
                <Badge variant="secondary">{msgs.length} messages</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {msgs.map(msg => (
                <div key={msg.id} className={`flex items-start gap-3 p-3 rounded-lg ${msg.sender_role === "admin" ? "bg-primary/5" : "bg-muted"}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center ${msg.sender_role === "admin" ? "bg-primary/10" : "bg-muted"}`}>
                    {msg.sender_role === "admin" ? <Shield className="w-3 h-3 text-primary" /> : <User className="w-3 h-3 text-muted-foreground" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{msg.sender_role === "admin" ? "Admin" : "Client"}</span>
                      <span className="text-xs text-muted-foreground">{format(new Date(msg.created_date), "MMM dd, HH:mm")}</span>
                    </div>
                    {msg.subject && <p className="text-xs text-muted-foreground">{msg.subject}</p>}
                    <p className="text-sm mt-1">{msg.body}</p>
                  </div>
                </div>
              ))}
              {replyTo === email ? (
                <div className="flex gap-2 pt-2">
                  <Textarea value={replyBody} onChange={e => setReplyBody(e.target.value)} placeholder="Type your reply..." rows={2} className="bg-muted border-border" />
                  <div className="flex flex-col gap-1">
                    <Button size="sm" onClick={sendReply} className="bg-primary text-primary-foreground gap-1"><Send className="w-3 h-3" /> Send</Button>
                    <Button size="sm" variant="ghost" onClick={() => setReplyTo(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setReplyTo(email)}>Reply</Button>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}