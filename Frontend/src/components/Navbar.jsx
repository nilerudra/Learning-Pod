import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Logo from "./Logo";
import AccountMenu from "./AccountMenu";
import { openChatbot } from "../utils/chatbot";
import "./ui.css";

// Slim top bar for phones and tablets. Wider screens have all of this in the sidebar.
const Navbar = () => (
  <header className="ui fixed inset-x-0 top-0 z-1000 flex h-[var(--shell-top)] items-center justify-between border-b border-[var(--line)] bg-white pl-4 pr-2 lg:hidden">
    <Link to="/dashboard" className="lp-display flex min-h-11 items-center gap-2 text-lg font-bold">
      <Logo size={30} />
      Learning Pod
    </Link>
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={openChatbot}
        aria-label="Ask AI"
        title="Ask AI"
        className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-[var(--violet)] hover:bg-[var(--mint)]"
      >
        <Sparkles size={22} />
      </button>
      <AccountMenu />
    </div>
  </header>
);

export default Navbar;
