import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronsUpDown, LogOut, User } from "lucide-react";
import { getStoredUser, logOut } from "../utils/session";

// The account button and its menu. `wide` shows the name too and opens upwards, for the sidebar.
const AccountMenu = ({ wide }) => {
  const [user] = useState(getStoredUser);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  if (!user) {
    return (
      <Link to="/" className="lp-btn lp-btn-quiet !min-h-11 !px-4 !py-2">
        Log in
      </Link>
    );
  }

  const itemStyle =
    "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-[var(--mint)]";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Your account"
        className={
          wide
            ? "flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left hover:bg-white/70"
            : "grid h-11 w-11 cursor-pointer place-items-center rounded-full"
        }
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--violet)] text-lg font-bold text-white">
          {user.photo ? (
            <img src={user.photo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          ) : (
            user.name?.[0]
          )}
        </span>
        {wide && (
          <>
            <span className="min-w-0 flex-1 truncate font-semibold">{user.name}</span>
            <ChevronsUpDown size={17} className="shrink-0 text-[var(--muted)]" aria-hidden="true" />
          </>
        )}
      </button>
      {isOpen && (
        <div
          className={`absolute z-10 rounded-lg border border-[var(--line)] bg-white p-2 shadow-[0_20px_40px_-20px_rgba(21,50,44,0.4)] ${
            wide ? "bottom-full left-0 mb-2 w-full" : "right-0 mt-2 w-64"
          }`}
        >
          <div className="mb-1 border-b border-[var(--line)] px-3 pb-3 pt-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-[var(--muted)]">{user.email}</p>
          </div>
          <Link to="/profile" className={itemStyle} onClick={() => setIsOpen(false)}>
            <User size={18} aria-hidden="true" /> Your profile
          </Link>
          <button type="button" className={itemStyle} onClick={logOut}>
            <LogOut size={18} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
