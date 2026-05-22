import React from "react";
import { Check } from "lucide-react";

const steps = [
  "Registration",
  "Personal Info",
  "Account Setup",
  "KYC Documents",
  "Source of Funds",
  "Declarations",
  "Submission"
];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        {steps.map((label, i) => (
          <div key={i} className="flex flex-col items-center z-10 relative">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-all duration-300 ${
              i < currentStep
                ? "bg-primary border-primary text-primary-foreground"
                : i === currentStep
                ? "border-primary text-primary bg-primary/10"
                : "border-border text-muted-foreground bg-card"
            }`}>
              {i < currentStep ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-[10px] mt-1.5 font-medium hidden sm:block ${
              i <= currentStep ? "text-primary" : "text-muted-foreground"
            }`}>
              {label}
            </span>
          </div>
        ))}
        {/* Progress line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-border -z-0">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}