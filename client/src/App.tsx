import Home from "@/pages/Home";
import CompanyPolicies from "@/pages/CompanyPolicies";
import ThankYou from "@/pages/ThankYou";
import NotFound from "@/pages/NotFound";
import { normalisePath, RoutePathContext } from "@/lib/routes";

/** Ordinary links load complete HTML documents, keeping content and metadata aligned. */
export default function App({ ssrPath }: { ssrPath?: string }) {
  const path = normalisePath(ssrPath ?? (typeof window === "undefined" ? "/" : window.location.pathname));
  const page = path === "/" ? <Home /> : path === "/company-policies" ? <CompanyPolicies /> : path === "/thank-you" ? <ThankYou /> : <NotFound />;
  return <RoutePathContext.Provider value={path}>{page}</RoutePathContext.Provider>;
}
