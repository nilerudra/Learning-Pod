import React from "react";
import { Navigate } from "react-router-dom";
import "../ui.css";

// Page background and heading shared by every form page. Sends logged-out visitors home.
export const FormPage = ({ title, intro, wide, children }) => {
  if (!localStorage.getItem("userId")) return <Navigate to="/" replace />;
  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-28 pt-10 sm:px-8">
      <div className={`mx-auto ${wide ? "max-w-5xl" : "max-w-2xl"}`}>
        <h1 className="text-3xl font-bold [overflow-wrap:anywhere] sm:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-xl text-[var(--muted)]">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
};

export const Panel = ({ as: Tag = "div", className = "", ...props }) => (
  <Tag
    className={`rounded-xl border border-[var(--line)] bg-white p-5 sm:p-7 ${className}`}
    {...props}
  />
);

const Optional = () => <span className="font-normal text-[var(--muted)]"> (optional)</span>;

// Wraps one input, select or textarea with its label
export const Field = ({ label, hint, optional, children }) => (
  <label className="block">
    <span className="font-semibold">{label}</span>
    {optional && <Optional />}
    {hint && <span className="block text-sm text-[var(--muted)]">{hint}</span>}
    <span className="mt-1.5 block">{children}</span>
  </label>
);

// Pick one option, or several with `multiple`. Options are strings or [value, label] pairs.
export const Choices = ({ legend, hint, name, options, value, onChange, multiple, required }) => {
  const isOn = (option) => (multiple ? value.includes(option) : value === option);
  const pick = (option) => {
    if (!multiple) return onChange(option);
    onChange(isOn(option) ? value.filter((v) => v !== option) : [...value, option]);
  };

  return (
    <fieldset>
      <legend>
        <span className="font-semibold">{legend}</span>
        {!required && <Optional />}
        {hint && <span className="block text-sm text-[var(--muted)]">{hint}</span>}
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const [key, label] = Array.isArray(option) ? option : [option, option];
          return (
            <label
              key={key}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-[var(--line)] px-3.5 py-2 transition-colors hover:border-[var(--violet)] has-[:checked]:border-[var(--violet)] has-[:checked]:bg-[var(--violet-pale)]"
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                checked={isOn(key)}
                onChange={() => pick(key)}
                required={required && !multiple}
                className="h-[1.1rem] w-[1.1rem] shrink-0 accent-[var(--violet)]"
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export const FormError = ({ children }) => (
  <p role="alert" className="rounded-lg bg-[#ffe6df] px-4 py-3">
    {children}
  </p>
);
