import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";

export type Route = { path: string; hash: string };

function readRoute(): Route {
  const p = window.location.pathname.replace(/\/+$/, "");
  return { path: p === "" ? "/" : p, hash: window.location.hash };
}

/** Client-side navigation that keeps real, shareable URLs. */
export function navigate(to: string, options?: { replace?: boolean }) {
  const url = new URL(to, window.location.origin);
  if (url.origin !== window.location.origin) {
    window.location.href = to;
    return;
  }
  const next = url.pathname + url.search + url.hash;
  if (options?.replace) window.history.replaceState({}, "", next);
  else window.history.pushState({}, "", next);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return route;
}

type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
};

/** Internal link: renders a real <a href> (crawlable, middle-click friendly) but navigates without a full reload. */
export function AppLink({ href, onClick, target, children, ...rest }: AppLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (target && target !== "_self") return;
    if (/^(https?:|mailto:|tel:)/i.test(href)) return;
    e.preventDefault();
    navigate(href);
  };
  return (
    <a href={href} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
