import Home from "@/pages/Home";
import CompanyPolicies from "@/pages/CompanyPolicies";
import ThankYou from "@/pages/ThankYou";
import NotFound from "@/pages/NotFound";
import { normalisePath, RoutePathContext } from "@/lib/routes";
import { useEffect } from "react";

/** Ordinary links load complete HTML documents, keeping content and metadata aligned. */
export default function App({ ssrPath }: { ssrPath?: string }) {
  const path = normalisePath(ssrPath ?? (typeof window === "undefined" ? "/" : window.location.pathname));
  useEffect(() => {
    // Preview mounts client-side, so the anchor may not exist at navigation time.
    // The published prerendered page benefits from the same font-ready alignment.
    if (!window.location.hash) return;
    let anchor: string;
    try {
      anchor = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    let active = true;
    const scrollToAnchor = () => {
      if (active) document.getElementById(anchor)?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    scrollToAnchor();
    void document.fonts.ready.then(scrollToAnchor);
    return () => { active = false; };
  }, [path]);
  const page = path === "/" ? <Home /> : path === "/company-policies" ? <CompanyPolicies /> : path === "/thank-you" ? <ThankYou /> : <NotFound />;
  return <RoutePathContext.Provider value={path}>{page}</RoutePathContext.Provider>;
}
