import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, Users, FileCheck, MessageSquare, Activity, ArrowLeft, Lock, Landmark, FileText, UserCheck, Wallet, BarChart2, TrendingUp, RepeatIcon, Globe, ScanSearch, ShieldAlert } from "lucide-react";
import NotificationBell from "@/components/notifications/NotificationBell";

const navItems = [
  { icon: Users, label: "Applications", path: "/admin" },
  { icon: Wallet, label: "Client Accounts", path: "/admin/accounts" },
  { icon: FileCheck, label: "Documents", path: "/admin/documents" },
  { icon: MessageSquare, label: "Messages", path: "/admin/messages" },
  { icon: Activity, label: "Transactions", path: "/admin/transactions" },
  { icon: Globe, label: "Crypto Withdrawals", path: "/admin/crypto-withdrawals" },
  { icon: TrendingUp, label: "Fixed Deposits", path: "/admin/fixed-deposits" },
  { icon: RepeatIcon, label: "Standing Orders", path: "/admin/standing-orders" },
  { icon: Lock, label: "Escrow", path: "/admin/escrow" },
  { icon: Landmark, label: "SKR", path: "/admin/skr" },
  { icon: FileText, label: "Bank References", path: "/admin/bank-references" },
  { icon: UserCheck, label: "Relationship Mgrs", path: "/admin/relationship-managers" },
  { icon: BarChart2, label: "RM Dashboard", path: "/admin/rm-dashboard" },
  { icon: Globe, label: "Tax Declarations", path: "/admin/tax-declarations" },
  { icon: ScanSearch, label: "Sanctions Screening", path: "/admin/sanctions-screening" },
  { icon: ShieldAlert, label: "Enhanced Due Diligence", path: "/admin/edd" },
  { icon: UserCheck, label: "Power of Attorney", path: "/admin/poa" },
];

export default function AdminSidebar({ onClose }) {
  const location = useLocation();

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-7 h-7 text-primary" />
            <div>
              <span className="font-heading text-sm font-semibold">Aurexis</span>
              <span className="text-[10px] text-muted-foreground ml-1">Admin</span>
            </div>
          </div>
          <NotificationBell role="admin" />
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted">
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </div>
    </div>
  );
}