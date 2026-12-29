import { Link } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";

export default function ConnectionBanner({ status, onReconnect }) {
  if (status === "connected" || status === "connecting") return null;

  return (
    <Alert tone="warning" className="m-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      {status === "reconnecting" ? (
        <>
          <Spinner label="Reconnecting" className="h-4 w-4" />
          <span className="flex-1">
            Reconnecting… You can send messages again once you&apos;re back online.
          </span>
        </>
      ) : (
        <>
          <span className="flex-1">Live chat refused the connection.</span>
          <Button variant="secondary" size="sm" onClick={onReconnect}>
            Try again
          </Button>
          <Link to="/login" className="font-medium underline underline-offset-4">
            Log in again
          </Link>
        </>
      )}
    </Alert>
  );
}
