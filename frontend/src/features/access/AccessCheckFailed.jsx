import Button from "../../components/ui/Button";
import StateMessage from "../../components/ui/StateMessage";
import { useAccess } from "./access";

/** Shown when we don't know what the user can open. */
export default function AccessCheckFailed() {
  const { isRefreshing, refresh } = useAccess();

  return (
    <StateMessage
      tone="error"
      title="Couldn't check your access"
      action={
        <Button variant="secondary" isBusy={isRefreshing} busyLabel="Checking" onClick={refresh}>
          Try again
        </Button>
      }
    >
      Check your connection and try again.
    </StateMessage>
  );
}
