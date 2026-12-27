import React from "react";
import { Link, Navigate } from "react-router-dom";
import { Compass, PenTool, Search } from "lucide-react";
import { getStoredUser } from "../../utils/session";
import PodSection from "./PodSection";
import RoadmapSection from "./RoadmapSection";
import "../ui.css";

const SHORTCUTS = [
  ["/roadmap-list", Compass, "Browse fields", "Find something new to learn", "var(--sky)"],
  ["/explore", Search, "Find a pod", "See public groups you can join", "#ffd9cd"],
  ["/whiteboard", PenTool, "Open the whiteboard", "Sketch an idea or take notes", "var(--violet-pale)"],
];

const Dashboard = () => {
  const user = getStoredUser();
  const userId = localStorage.getItem("userId");

  if (!user || !userId) return <Navigate to="/" replace />;

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-24 pt-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Hello, {user.name?.split(" ")[0] || "there"}
        </h1>

        <div className="mt-6 grid gap-10 min-[72rem]:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0">
            <RoadmapSection userId={userId} />
          </div>
          <div className="min-w-0">
            <PodSection userId={userId} />
          </div>
        </div>

        <nav className="mt-10 grid gap-4 md:grid-cols-3" aria-label="Shortcuts">
          {SHORTCUTS.map(([to, Icon, title, text, color]) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-4 rounded-xl p-5 transition-transform duration-200 hover:-translate-y-1"
              style={{ background: color }}
            >
              <Icon size={26} className="shrink-0" aria-hidden="true" />
              <span>
                <span className="lp-display block text-lg font-semibold">{title}</span>
                <span className="block text-sm">{text}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Dashboard;
