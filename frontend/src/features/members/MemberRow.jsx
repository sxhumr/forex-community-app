import { useState } from "react";
import Button from "../../components/ui/Button";
import Avatar from "../account/Avatar";

// Must match GRANT_MONTHS in the API's utils/membership.js
const GRANTS = [1, 3, 12];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const monthsLabel = (months) => `${months} ${months === 1 ? "month" : "months"}`;

function accessLabel({ role, paidUntil }) {
  if (role === "admin") return "Admin, always has access";
  if (!paidUntil) return "Free";
  const date = new Date(paidUntil);
  return `${date > new Date() ? "Paid until" : "Ended"} ${dateFormat.format(date)}`;
}

/** @param {{ member: import("./membersApi").Member, onGrant: (months: number) => Promise<void> }} props */
export default function MemberRow({ member, onGrant }) {
  const [savingMonths, setSavingMonths] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const isPaid = member.paidUntil && new Date(member.paidUntil) > new Date();

  const grant = async (months) => {
    setSavingMonths(months);
    setConfirming(false);
    await onGrant(months);
    setSavingMonths(null);
  };

  return (
    <li className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Avatar name={member.username} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{member.username}</p>
          <p className="truncate text-sm text-muted">{member.email}</p>
          <p className={`mt-1 text-sm ${isPaid || member.role === "admin" ? "text-accent" : "text-muted"}`}>
            {accessLabel(member)}
          </p>
        </div>
      </div>
      {member.role !== "admin" && (
        <div role="group" aria-label={`Access for ${member.username}`} className="flex flex-wrap gap-2">
          {GRANTS.map((months) => (
            <Button
              key={months}
              variant="secondary"
              size="sm"
              disabled={savingMonths !== null}
              isBusy={savingMonths === months}
              busyLabel="Saving"
              onClick={() => grant(months)}
              aria-label={`Add ${monthsLabel(months)} for ${member.username}`}
            >
              +{monthsLabel(months)}
            </Button>
          ))}
          {isPaid && (
            <Button
              variant="danger"
              size="sm"
              disabled={savingMonths !== null}
              isBusy={savingMonths === 0}
              busyLabel="Removing"
              onClick={() => (confirming ? grant(0) : setConfirming(true))}
              onBlur={() => setConfirming(false)}
            >
              {confirming ? "Confirm removal" : "Remove access"}
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
