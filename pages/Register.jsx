import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import StepIndicator from "../components/register/StepIndicator";
import Step1Basic from "../components/register/Step1Basic";
import Step2Personal from "../components/register/Step2Personal";
import Step3Account from "../components/register/Step3Account";
import Step4KYC from "../components/register/Step4KYC";
import Step5Funds from "../components/register/Step5Funds";
import Step6Declarations from "../components/register/Step6Declarations";
import Step7Status from "../components/register/Step7Status";

export default function Register() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    base44.auth.isAuthenticated().then(authed => {
      setIsAuthenticated(authed);
      if (authed) {
        base44.auth.me().then(user => {
          if (user) {
            setData(prev => ({ ...prev, full_name: user.full_name || "", email: user.email || "" }));
          }
        }).catch(() => {});
      }
    });
  }, []);

  const onChange = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const acctNum = "AUR" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
    await base44.entities.ClientApplication.create({
      ...data,
      status: "pending",
      risk_score: "medium",
      account_number: acctNum,
      balance: 0,
    });

    // Send welcome email
    try {
      await base44.functions.invoke('welcomeEmail', {
        type: 'welcome',
        email: data.email,
        name: data.full_name,
      });
    } catch (e) { /* non-blocking */ }

    toast.success("Application submitted successfully!");
    setStep(6);
    setSubmitting(false);
  };

  const next = () => {
    if (step === 5) {
      handleSubmit();
    } else {
      setStep(s => s + 1);
    }
  };
  const back = () => setStep(s => s - 1);

  const stepComponents = [
    <Step1Basic data={data} onChange={onChange} onNext={next} />,
    <Step2Personal data={data} onChange={onChange} onNext={next} onBack={back} />,
    <Step3Account data={data} onChange={onChange} onNext={next} onBack={back} />,
    <Step4KYC data={data} onChange={onChange} onNext={next} onBack={back} isAuthenticated={isAuthenticated} />,
    <Step5Funds data={data} onChange={onChange} onNext={next} onBack={back} isAuthenticated={isAuthenticated} />,
    <Step6Declarations data={data} onChange={onChange} onNext={next} onBack={back} />,
    <Step7Status />,
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
          <h1 className="font-heading text-2xl font-bold">Open an Account</h1>
          <p className="text-sm text-muted-foreground">Aurexis Private Bank</p>
        </div>

        <StepIndicator currentStep={step} />

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-card border border-border rounded-2xl p-6 sm:p-8"
        >
          {stepComponents[step]}
          {submitting && (
            <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Submitting your application...
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}