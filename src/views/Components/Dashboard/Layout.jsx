import React from "react";
import Tabs from "./Tabs";
export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen">
      <Tabs />
      <div className="">
        {children}
      </div>
    </div>
  );
}
