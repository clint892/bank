import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Clock, Shield, CheckCircle2 } from "lucide-react";

export default function Step7Status() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-8"
    >
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
        <Clock className="w-10 h-10 text-primary" />
      </div>
      <h2 className="font-heading text-3xl font-bold mb-3">Application Submitted</h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">
        Your application is now under <span className="text-primary font-medium">Pending Compliance Review</span>. 
        Our team will verify your documents and notify you within 2-5 business days.
      </p>
      <div className="bg-card border border-border rounded-xl p-6 max-w-md mx-auto mb-8">
        <h3 className="font-semibold mb-4">What happens next?</h3>
        <div className="space-y-4 text-left">
          {[
            { icon: Shield, text: "Our compliance team reviews your KYC documents" },
            { icon: CheckCircle2, text: "Identity and source of funds verification" },
            { icon: Clock, text: "Account activation within 2-5 business days" },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <item.icon className="w-4 h-4 text-primary mt-0.5" />
              <span className="text-sm text-muted-foreground">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
      <Link to="/dashboard">
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
          Go to Client Portal
        </Button>
      </Link>
    </motion.div>
  );
}