import LoadError from "../../components/ui/LoadError";
import { useAccess } from "./access";

/** Shown when we don't know what the user can open. */
export default function AccessCheckFailed() {
  const { isRefreshing, refresh } = useAccess();

  return (
    <LoadError title="Couldn't check your access" onRetry={refresh} isRetrying={isRefreshing}>
      Check your connection and try again.
    </LoadError>
  );
}
