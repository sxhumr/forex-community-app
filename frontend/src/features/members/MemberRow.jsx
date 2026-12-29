import { useState } from "react";
import Button from "../../components/ui/Button";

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
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isPaid = member.paidUntil && new Date(member.paidUntil) > new Date();

  const grant = async (months) => {
    setSaving(true);
    setConfirming(false);
    await onGrant(months);
    setSaving(false);
  };

  return (
    <li className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{member.username}</p>
        <p className="truncate text-sm text-muted">{member.email}</p>
        <p className={`mt-1 text-sm ${isPaid || member.role === "admin" ? "text-accent" : "text-muted"}`}>
          {accessLabel(member)}
        </p>
      </div>
      {member.role !== "admin" && (
        <div role="group" aria-label={`Access for ${member.username}`} className="flex flex-wrap gap-2">
          {GRANTS.map((months) => (
            <Button
              key={months}
              variant="secondary"
              size="sm"
              disabled={saving}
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
              disabled={saving}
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
