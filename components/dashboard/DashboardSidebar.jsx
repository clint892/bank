import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Shield, LayoutDashboard, Send, FileText, MessageSquare, Upload, Settings, LogOut, Lock, Landmark, ArrowLeftRight, Vault, RepeatIcon, TrendingUp, BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import NotificationBell from "@/components/notifications/NotificationBell";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
  { icon: Send, label: "Wire Transfer", path: "/dashboard/transfer" },
  { icon: FileText, label: "Transactions", path: "/dashboard/transactions" },
  { icon: BookOpen, label: "Statement", path: "/dashboard/statement" },
  { icon: FileText, label: "MT103 Confirmations", path: "/dashboard/mt103" },
  { icon: Vault, label: "Asset Management", path: "/dashboard/assets" },
  { icon: ArrowLeftRight, label: "FX Exchange", path: "/dashboard/exchange" },
  { icon: TrendingUp, label: "Fixed Deposits", path: "/dashboard/fixed-deposits" },
  { icon: RepeatIcon, label: "Standing Orders", path: "/dashboard/standing-orders" },
  { icon: Lock, label: "Escrow", path: "/dashboard/escrow" },
  { icon: Landmark, label: "SKR Issuance", path: "/dashboard/skr" },
  { icon: FileText, label: "Bank Reference", path: "/dashboard/bank-reference" },
  { icon: MessageSquare, label: "Messages", path: "/dashboard/messages" },
  { icon: Upload, label: "Documents", path: "/dashboard/documents" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

export default function DashboardSidebar({ onClose }) {
  const location = useLocation();

  const handleLogout = () => {
    sessionStorage.removeItem("aurexis_2fa_verified");
    base44.auth.logout("/");
  };

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" onClick={onClose}>
            <Shield className="w-7 h-7 text-primary" />
            <div>
              <span className="font-heading text-sm font-semibold">Aurexis</span>
              <span className="text-[10px] text-muted-foreground ml-1">Private Bank</span>
            </div>
          </Link>
          <NotificationBell role="client" />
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
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 w-full transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}