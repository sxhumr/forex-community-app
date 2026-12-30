import Button from "./Button";
import StateMessage from "./StateMessage";

/** Shown in place of content that couldn't be loaded. */
export default function LoadError({ title, onRetry, isRetrying = false, children }) {
  return (
    <StateMessage
      tone="error"
      title={title}
      action={
        <Button variant="secondary" isBusy={isRetrying} busyLabel="Trying again" onClick={onRetry}>
          Try again
        </Button>
      }
    >
      {children}
    </StateMessage>
  );
}
