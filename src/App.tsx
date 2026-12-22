import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadStore, saveStore, type Store } from "./bookings";
import Website from "./site/Website";
import Dashboard from "./clinic/Dashboard";

// Two screens, picked by the address: "#/clinic..." is the clinic's dashboard, anything else the public website.
// A hash route works on any static host (Bolt, Netlify, Vercel) with no server rewrite rules.
// Menu links are plain anchors to element ids ("#team", "#/clinic/chairs"), so the browser scrolls to them itself.
export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const [store, setStoreState] = useState<Store>(() => loadStore(new Date()));
  const route = hash.startsWith("#/clinic") ? "clinic" : "site";

  const setStore = useCallback((next: Store) => {
    saveStore(next);
    setStoreState(next);
  }, []);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    // Another tab (the website or the dashboard) changed the bookings: show them here too.
    const onStorage = () => setStoreState(loadStore(new Date()));
    window.addEventListener("hashchange", onHash);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Only when a screen has just been drawn (first load, or website <-> dashboard) was the section missing at click time,
  // so go to it here. Links within one screen must be left to the browser: scrolling here would undo them.
  const drawnRoute = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (drawnRoute.current === route) return;
    const firstLoad = drawnRoute.current === null;
    drawnRoute.current = route;
    const section = document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView({ behavior: "instant" });
    else if (!firstLoad) window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, hash]);

  useEffect(() => {
    document.title = route === "clinic" ? "Lumen Dental — clinic dashboard" : "Lumen Dental — book your visit online";
  }, [route]);

  return route === "clinic" ? (
    <Dashboard store={store} setStore={setStore} hash={hash} />
  ) : (
    <Website store={store} setStore={setStore} />
  );
}
