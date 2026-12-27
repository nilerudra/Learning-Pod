import React, { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Briefcase,
  Cog,
  HeartPulse,
  House,
  Leaf,
  Megaphone,
  Palette,
  Scale,
  Search,
  Users,
} from "lucide-react";
import FIELDS from "../../../fields.json";
import FieldView from "./FieldView";
import "../ui.css";

// Icon and colour for each category in fields.json
const LOOKS = {
  "Everyday Skills": [House, "var(--sun)"],
  "Natural Sciences": [Atom, "var(--sky)"],
  "Social Sciences": [Users, "#ffd9cd"],
  Humanities: [BookOpen, "var(--violet-pale)"],
  "Engineering and Technology": [Cog, "var(--mint)"],
  "Medical Sciences": [HeartPulse, "#ffd9cd"],
  Arts: [Palette, "var(--sun)"],
  "Business and Management": [Briefcase, "var(--sky)"],
  "Environmental and Sustainability": [Leaf, "var(--mint)"],
  "Law and Legal Studies": [Scale, "var(--violet-pale)"],
  "Communication and Media": [Megaphone, "var(--sun)"],
};

const fieldLink = (field) => `/roadmap-list?field=${encodeURIComponent(field)}`;

const Browse = () => {
  const [search, setSearch] = useState("");
  const typed = search.trim();
  const query = typed.toLowerCase();

  const shown = FIELDS.map(({ category, fields }) => ({
    category,
    // A matching category name shows everything in it
    fields: category.toLowerCase().includes(query)
      ? fields
      : fields.filter((field) => field.toLowerCase().includes(query)),
  })).filter(({ fields }) => fields.length > 0);
  const exact = FIELDS.some(({ fields }) => fields.some((f) => f.toLowerCase() === query));

  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">What would you like to learn?</h1>
      <p className="mt-2 text-[var(--muted)]">
        Pick a field to look inside, or type anything you’re curious about.
      </p>
      <div className="relative mt-6 max-w-xl">
        <Search
          size={20}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Search fields"
          placeholder="Try baking, psychology or robotics"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="lp-input !min-h-13 !pl-12"
        />
      </div>

      {typed && !exact && (
        <Link
          to={fieldLink(typed)}
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline"
        >
          <span className="[overflow-wrap:anywhere]">Learn about “{typed}”</span>
          <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
        </Link>
      )}

      <div className="mt-6 gap-5 lg:columns-2">
        {shown.map(({ category, fields }) => {
          const [Icon, color] = LOOKS[category] ?? [BookOpen, "var(--mint)"];
          return (
            <section
              key={category}
              className="mb-5 break-inside-avoid rounded-xl border border-[var(--line)] bg-white p-5"
            >
              <h2 className="flex items-center gap-3 text-xl font-bold">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg"
                  style={{ background: color }}
                >
                  <Icon size={21} aria-hidden="true" />
                </span>
                {category}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {fields.map((field) => (
                  <li key={field}>
                    <Link
                      to={fieldLink(field)}
                      className="inline-flex min-h-11 items-center rounded-lg bg-[#eef6f1] px-3.5 py-1.5 font-medium transition-colors hover:bg-[var(--violet)] hover:text-white"
                    >
                      {field}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
};

const RoadmapList = () => {
  // The open field lives in the address, so refresh and the back button work
  const [params] = useSearchParams();
  const field = params.get("field")?.trim();

  if (!localStorage.getItem("userId")) return <Navigate to="/" replace />;

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-28 pt-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {field ? <FieldView key={field} field={field} /> : <Browse />}
      </div>
    </div>
  );
};

export default RoadmapList;
