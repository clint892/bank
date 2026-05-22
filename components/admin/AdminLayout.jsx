import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import NotificationBell from "@/components/notifications/NotificationBell";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background font-body flex">
      <div className="hidden lg:block w-60 flex-shrink-0">
        <div className="fixed w-60 h-screen">
          <AdminSidebar onClose={() => {}} />
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border px-4 py-3 flex items-center justify-between">
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon"><Menu className="w-5 h-5" /></Button>
          </SheetTrigger>
          <NotificationBell role="admin" />
        </div>
        <SheetContent side="left" className="p-0 w-60">
          <AdminSidebar onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex-1 min-w-0">
        <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}