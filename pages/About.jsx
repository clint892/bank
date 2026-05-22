import React from "react";
import { motion } from "framer-motion";
import { Shield, Award, Globe, Users } from "lucide-react";

const values = [
  { icon: Shield, title: "Integrity", desc: "We uphold the highest ethical standards in all our dealings, ensuring complete transparency and trust." },
  { icon: Award, title: "Excellence", desc: "Every service we deliver meets the exacting standards expected by sophisticated global investors." },
  { icon: Globe, title: "Global Reach", desc: "With presence across key financial hubs, we connect your wealth to opportunities worldwide." },
  { icon: Users, title: "Discretion", desc: "Your privacy is paramount. We maintain absolute confidentiality in every client relationship." },
];

export default function About() {
  return (
    <div>
      <section className="py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px w-12 bg-primary" />
              <span className="text-primary text-sm tracking-widest uppercase">About Us</span>
            </div>
            <h1 className="font-heading text-4xl lg:text-5xl font-bold mb-6">A Legacy of Financial Excellence</h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Aurexis Private Bank was established to serve the discerning needs of high-net-worth individuals and corporations seeking 
              sophisticated offshore banking solutions. With a foundation built on Swiss banking principles, we combine tradition with 
              cutting-edge digital infrastructure.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold mb-6">Our Heritage</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Founded on the principles of privacy, security, and personalized service, Aurexis Private Bank has evolved 
                  into a premier offshore financial institution serving clients across more than 50 countries.
                </p>
                <p>
                  Our team comprises former executives from leading Swiss, London, and Dubai-based financial institutions, 
                  bringing decades of combined expertise in international wealth management, compliance, and structured finance.
                </p>
                <p>
                  We operate under strict regulatory frameworks and maintain the highest standards of anti-money laundering 
                  (AML) and know-your-customer (KYC) compliance, ensuring that our services meet international banking standards.
                </p>
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl p-8 lg:p-12">
              <div className="space-y-8">
                {[
                  { year: "2008", event: "Founded in Zurich with a vision for modern offshore banking" },
                  { year: "2012", event: "Expanded operations to Dubai International Financial Centre" },
                  { year: "2016", event: "Launched digital banking platform serving 10,000+ clients" },
                  { year: "2020", event: "Achieved $10B+ in assets under management" },
                  { year: "2024", event: "Introduced AI-powered compliance and SWIFT automation" },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="text-primary font-heading font-bold text-lg min-w-[60px]">{item.year}</div>
                    <div className="text-sm text-muted-foreground border-l border-border pl-4">{item.event}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <v.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}