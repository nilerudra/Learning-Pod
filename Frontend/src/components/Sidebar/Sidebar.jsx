import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Compass, Home, Map, MessageCircle, PenTool, Search, Sparkles } from "lucide-react";
import Logo from "../Logo";
import AccountMenu from "../AccountMenu";
import { openChatbot } from "../../utils/chatbot";
import "../ui.css";

// `match` lists the other pages that belong to the same section
const ROUTES = [
  { path: "/dashboard", label: "Home", icon: Home },
  { path: "/career-path", label: "Roadmaps", icon: Map, match: ["/form", "/roadmap/", "/learn/", "/quiz/"] },
  { path: "/roadmap-list", label: "Fields", icon: Compass, match: ["/static-roadmap"] },
  { path: "/pod", label: "My pods", icon: MessageCircle, match: ["/resource", "/folder/", "/create-pod", "/task-creation", "/submission"] },
  { path: "/explore", label: "Find pods", icon: Search },
  { path: "/whiteboard", label: "Board", icon: PenTool },
];

// A sidebar on wide screens, tabs along the bottom on phones and tablets
const Sidebar = () => {
  const { pathname } = useLocation();
  const isActive = ({ path, match = [] }) =>
    pathname === path || match.some((m) => `${pathname}/`.startsWith(m));

  return (
    <>
      <aside className="ui fixed inset-y-0 left-0 z-1000 flex w-[var(--shell-left)] flex-col overflow-x-clip bg-[var(--mint)] px-3 py-4 max-lg:hidden">
        <Link to="/dashboard" className="lp-display flex min-h-11 items-center gap-2.5 px-2 text-xl font-bold">
          <Logo />
          Learning Pod
        </Link>

        <nav aria-label="Main" className="mt-5 min-h-0 flex-1 space-y-1 overflow-y-auto">
          {ROUTES.map((route) => {
            const { path, label, icon: Icon } = route;
            const active = isActive(route);
            return (
              <Link
                key={path}
                to={path}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold transition-colors ${
                  active ? "bg-[var(--violet)] text-white" : "hover:bg-white/70"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={openChatbot}
          className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-lg bg-[var(--sun)] px-3 font-semibold transition-colors hover:bg-[#ffcf38]"
        >
          <Sparkles size={20} aria-hidden="true" />
          Ask AI
        </button>
        <div className="mt-2">
          <AccountMenu wide />
        </div>
      </aside>

      <nav
        aria-label="Main"
        className="app-tabs ui fixed inset-x-0 bottom-0 z-1000 flex h-[var(--shell-bottom)] border-t border-[var(--line)] bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {ROUTES.map((route) => {
          const { path, label, icon: Icon } = route;
          const active = isActive(route);
          return (
            <Link
              key={path}
              to={path}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold tracking-tight ${
                active ? "text-[var(--violet)]" : "text-[var(--muted)]"
              }`}
            >
              <span
                className={`grid h-7 w-11 place-items-center rounded-full ${
                  active ? "bg-[var(--violet-pale)]" : ""
                }`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;
