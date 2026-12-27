import React from "react";
import { LogOut } from "lucide-react";
import { logOut } from "../../utils/session";

// Database ids start with the time they were made, which is when the account was created
const joinedOn = (userId) =>
  /^[0-9a-f]{24}$/i.test(userId)
    ? new Date(parseInt(userId.slice(0, 8), 16) * 1000).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;

// stats: [[value, label]]; a value is null until it has loaded
const ProfileHeader = ({ user, userId, stats }) => {
  const joined = joinedOn(userId);
  return (
    <div className="rounded-xl bg-[var(--mint)] p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span className="lp-display grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--violet)] text-4xl font-bold text-white">
          {user?.photo ? (
            <img src={user.photo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          ) : (
            user?.name?.[0]
          )}
        </span>
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{user?.name ?? "Your profile"}</h1>
          <p className="mt-1">{user?.email}</p>
          {joined && <p className="text-[var(--muted)]">Learning here since {joined}</p>}
        </div>
        <button type="button" onClick={logOut} className="lp-btn lp-btn-quiet self-start sm:self-center">
          <LogOut size={18} aria-hidden="true" /> Log out
        </button>
      </div>
      <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--green)]/30 pt-5">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-[var(--muted)] sm:text-base">{label}</dt>
            <dd className="lp-display text-3xl font-bold tabular-nums sm:text-4xl">{value ?? "–"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ProfileHeader;
