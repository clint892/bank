import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FXTicker from "./FXTicker";

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background font-body">
      <Navbar />
      <div className="pt-16 lg:pt-20">
        <FXTicker />
      </div>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}