/* global __BUILD_YEAR__ */
import React, { useSyncExternalStore } from "react";
import Logo from "./Logo";

const never = () => () => {};
// The page is built ahead of time, so start from the build's year and then use today's
const useYear = () =>
  useSyncExternalStore(never, () => new Date().getFullYear(), () => __BUILD_YEAR__);

const Footer = ({ links = [] }) => {
  const year = useYear();
  return (
  <footer className="border-t border-[var(--line)] py-8">
    <div className="lp-wrap flex flex-col gap-5 text-[var(--muted)] md:flex-row md:items-center md:justify-between">
      <p className="flex items-center gap-2.5">
        <Logo size={28} />© {year} Learning Pod
      </p>
      <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
        {links.map(([label, href]) => (
          <a key={href} href={href} className="hover:text-[var(--text)]">
            {label}
          </a>
        ))}
      </nav>
    </div>
  </footer>
  );
};

export default Footer;
