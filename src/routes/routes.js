import React from "react";

import MainLayout from "../views/Components/Dashboard/Layout";


const AuditHistory = React.lazy(() => import("../views/Inventory/AuditHistory"));
const ProjectSelection = React.lazy(() => import("../views/Inventory/ProjectSelection"));
const LocationSetup = React.lazy(() => import("../views/Inventory/LocationSetup"));
const DataCapture = React.lazy(() => import("../views/Inventory/DataCapture"));
const CaptureSummary = React.lazy(() => import("../views/Inventory/CaptureSummary"));
const InventoryDashboard = React.lazy(() => import("../views/Inventory/InventoryDashboard"));

const routes = [
  {
    path: "/",
    component: AuditHistory,
    layout: MainLayout,
    tabs: true,
  },
  {
    path: "/inventory/projects",
    component: ProjectSelection,
    layout: MainLayout,
    tabs: true,
  },
  {
    path: "/inventory/setup",
    component: LocationSetup,
    layout: MainLayout,
    tabs: true,
  },
  {
    path: "/inventory/capture",
    component: DataCapture,
    layout: MainLayout,
    tabs: true,
  },
  {
    path: "/inventory/summary",
    component: CaptureSummary,
    layout: MainLayout,
    tabs: true,
  },
  {
    path: "/inventory/dashboard",
    component: InventoryDashboard,
    layout: MainLayout,
  },
];

export default routes;
