import { useEffect, useState } from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import StateMessage from "../../components/ui/StateMessage";
import TextField from "../../components/ui/TextField";
import { errorMessage } from "../../services/http";
import MemberRow from "./MemberRow";
import { fetchMembers, grantAccess } from "./membersApi";

const SEARCH_DELAY_MS = 300;

/** Admins search for a member here, then add or remove paid access. */
export default function MembersPage() {
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ status: "loading", members: [], total: 0 });
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        fetchMembers(search, controller.signal)
          .then((data) => setState({ status: "ready", ...data }))
          .catch(() => {
            if (!controller.signal.aborted) setState({ status: "error", members: [], total: 0 });
          }),
      search ? SEARCH_DELAY_MS : 0
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, attempt]);

  const grant = async (id, months) => {
    setError("");
    try {
      const updated = await grantAccess(id, months);
      setState((current) => ({
        ...current,
        members: current.members.map((member) => (member.id === id ? updated : member)),
      }));
    } catch (err) {
      setError(errorMessage(err, "Couldn't change access. Check your connection and try again."));
    }
  };

  const { status, members, total } = state;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-semibold">Members</h1>
        <p className="mb-6 mt-1 text-muted">
          Paid members can open Private team updates, Live signals and Full trading course. Extra
          months are added to any time left. Removing access can take up to 5 minutes for someone
          who is online.
        </p>
        <TextField
          label="Search by name or email"
          type="search"
          autoComplete="off"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {error && (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        )}

        {status === "loading" && <StateMessage title="Loading members…" />}
        {status === "error" && (
          <StateMessage
            tone="error"
            title="Couldn't load members"
            action={
              <Button variant="secondary" onClick={() => setAttempt((count) => count + 1)}>
                Try again
              </Button>
            }
          />
        )}
        {status === "ready" && members.length === 0 && (
          <StateMessage title="No members found">Try another name or email.</StateMessage>
        )}
        {members.length > 0 && (
          <>
            <ul aria-label="Members" className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-6">
              {members.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  onGrant={(months) => grant(member.id, months)}
                />
              ))}
            </ul>
            {total > members.length && (
              <p className="mt-3 text-sm text-muted">
                Showing the first {members.length} of {total}. Search to find others.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
