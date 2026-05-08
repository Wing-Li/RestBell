import React from "react";
import { createRoot } from "react-dom/client";
import { ReminderPage } from "./pages/ReminderPage";
import { SettingsPage } from "./pages/SettingsPage";
import "./styles/global.css";

const params = new URLSearchParams(window.location.search);
const page = params.get("page");

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>{page === "reminder" ? <ReminderPage /> : <SettingsPage />}</React.StrictMode>,
);
