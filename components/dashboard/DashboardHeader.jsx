import React from "react";
import NotificationBell from "@/components/notifications/NotificationBell";
import { Menu } from "lucide-react";

export default function DashboardHeader({ onMenuClick }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-card border-b border-border lg:hidden">
      <button onClick={onMenuClick} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
        <Menu className="w-5 h-5" />
      </button>
      <NotificationBell role="client" />
    </div>
  );
}