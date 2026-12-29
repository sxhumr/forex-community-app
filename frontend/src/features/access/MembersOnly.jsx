import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import StateMessage from "../../components/ui/StateMessage";
import { useAccess } from "./access";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

/** Shown in place of a paid channel. */
export default function MembersOnly() {
  const { status, paidUntil, refresh } = useAccess();

  if (status === "error") {
    return (
      <StateMessage
        tone="error"
        title="Couldn't check your access"
        action={
          <Button variant="secondary" onClick={refresh}>
            Try again
          </Button>
        }
      >
        Check your connection and try again.
      </StateMessage>
    );
  }

  return (
    <div className="grid h-full place-items-center overflow-y-auto">
      <div className="flex flex-col items-center">
        <Icon name="lock" className="h-8 w-8 text-accent" />
        <StateMessage
          title="Members only"
          action={
            <Button variant="secondary" onClick={refresh}>
              Check again
            </Button>
          }
        >
          {paidUntil
            ? `Your access ended on ${dateFormat.format(new Date(paidUntil))}. Ask an admin to renew it.`
            : "This channel is for paid members. Ask an admin for access."}
        </StateMessage>
      </div>
    </div>
  );
}
