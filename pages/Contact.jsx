import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Mail, Phone, Clock } from "lucide-react";
import { toast } from "sonner";

const offices = [
  { city: "Zurich", address: "Bahnhofstrasse 42, 8001 Zurich, Switzerland", phone: "+41 44 123 4567" },
  { city: "Dubai", address: "DIFC Gate Village, Building 3, Dubai, UAE", phone: "+971 4 321 7890" },
  { city: "London", address: "1 Mayfair Place, London W1J 8AJ, UK", phone: "+447723501436" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Your message has been sent. Our team will respond within 24 hours.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div>
      <section className="py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">Contact Us</span>
            </div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-6">Get in Touch</h1>
            <p className="text-muted-foreground text-lg">
              Our team of private bankers is ready to assist you. Reach out to discuss your financial needs in confidence.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <h2 className="font-heading text-2xl font-bold mb-8">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="John Doe" required className="bg-card border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="john@example.com" required className="bg-card border-border" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="How can we help?" required className="bg-card border-border" />
                </div>
                <div className="space-y-2">
                  <Label>Message</Label>
                  <Textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Tell us about your needs..." rows={5} required className="bg-card border-border" />
                </div>
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">Send Message</Button>
              </form>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold mb-8">Our Offices</h2>
              <div className="space-y-6">
                {offices.map((o, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl p-6">
                    <h3 className="font-heading font-semibold text-lg text-primary mb-3">{o.city}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-primary/60" />{o.address}</div>
                      <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary/60" />{o.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 bg-card border border-border rounded-xl p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="font-semibold">Business Hours</span>
                </div>
                <p className="text-sm text-muted-foreground">Monday - Friday: 9:00 AM - 6:00 PM (Local Time)</p>
                <p className="text-sm text-muted-foreground">Emergency support available 24/7 for premium clients</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}