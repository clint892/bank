import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Send, MessageSquare, User, Shield } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const load = async () => {
    const me = await base44.auth.me();
    const msgs = await base44.entities.Message.filter({ client_email: me.email }, "-created_date");
    setMessages(msgs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSend = async () => {
    if (!body.trim()) return;
    setSending(true);
    const me = await base44.auth.me();
    await base44.entities.Message.create({
      client_email: me.email,
      sender_role: "client",
      subject: subject || "General Inquiry",
      body,
    });
    // Notify admins
    await base44.entities.Notification.create({
      recipient_email: "admin",
      recipient_role: "admin",
      type: "new_message",
      title: "New Client Message",
      body: `${me.full_name || me.email}: ${body.slice(0, 80)}`,
      link: "/admin/messages",
    });
    toast.success("Message sent to compliance team.");
    setSubject("");
    setBody("");
    await load();
    setSending(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Secure Messages</h1>
        <p className="text-sm text-muted-foreground">Communicate with the Aurexis compliance team</p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-base">New Message</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" className="bg-muted border-border" />
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Type your message..." rows={4} className="bg-muted border-border" />
          </div>
          <Button onClick={handleSend} disabled={sending || !body.trim()} className="bg-primary text-primary-foreground gap-2">
            <Send className="w-4 h-4" /> Send Message
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : messages.length === 0 ? (
          <Card className="border-border bg-card"><CardContent className="p-12 text-center"><MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" /><p className="text-muted-foreground">No messages yet.</p></CardContent></Card>
        ) : messages.map(msg => (
          <Card key={msg.id} className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${msg.sender_role === "admin" ? "bg-primary/10" : "bg-muted"}`}>
                  {msg.sender_role === "admin" ? <Shield className="w-4 h-4 text-primary" /> : <User className="w-4 h-4 text-muted-foreground" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">{msg.sender_role === "admin" ? "Compliance Team" : "You"}</span>
                    <span className="text-xs text-muted-foreground">{format(new Date(msg.created_date), "MMM dd, HH:mm")}</span>
                  </div>
                  {msg.subject && <p className="text-xs text-muted-foreground mb-1">{msg.subject}</p>}
                  <p className="text-sm">{msg.body}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}