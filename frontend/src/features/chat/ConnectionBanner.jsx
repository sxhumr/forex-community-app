import { Link } from "react-router-dom";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";

export default function ConnectionBanner({ status, onReconnect }) {
  if (status === "connected" || status === "connecting") return null;

  return (
    <Alert tone="warning" className="m-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      {status === "reconnecting" ? (
        "Reconnecting… You can send messages again once you're back online."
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
