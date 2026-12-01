import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Fonts are bundled with the site (latin letters only): no request to Google Fonts.
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource/michroma/latin-400.css";
import "@fontsource/space-mono/latin-400.css";
import "./index.css";
import "./home.css";
import App from "./App";
import Home from "./components/Home";
import LiquidChromeDefs from "./components/LiquidChromeDefs";
import Stats from "./components/Stats";
import Teaser from "./components/Teaser";

// Tiny router:
//   /       → home page built from your design (design/timlyn-design.webp)
//   /soon   → Y2K "launching soon" teaser
//   /full   → the older long landing page (not linked anywhere)
//   /stats  → your private numbers
const path = location.pathname.replace(/\/+$/, "") || "/";
const Page = path === "/stats" ? Stats : path === "/full" ? App : path === "/soon" ? Teaser : Home;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LiquidChromeDefs />
    <Page />
  </StrictMode>,
);
