import { useEffect, useState } from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Handoff from "../../components/ui/Skeleton";
import Spinner from "../../components/ui/Spinner";
import StateMessage from "../../components/ui/StateMessage";
import TextField from "../../components/ui/TextField";
import { errorMessage } from "../../services/http";
import MemberRow from "./MemberRow";
import MembersLayout from "./MembersLayout";
import { MemberRowsSkeleton } from "./MembersSkeleton";
import { currentMember, fetchMembers, grantAccess } from "./membersApi";

const SEARCH_DELAY_MS = 300;

/** Admins search for a member here, then add or remove paid access. */
export default function MembersPage() {
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ status: "loading", members: [], total: 0, search: "" });
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        fetchMembers(search, controller.signal)
          .then((data) => setState({ status: "ready", search, ...data }))
          .catch(() => {
            if (!controller.signal.aborted) setState({ status: "error", members: [], total: 0, search });
          }),
      search ? SEARCH_DELAY_MS : 0
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, attempt]);

  const showMember = (updated) =>
    setState((current) => ({
      ...current,
      members: current.members.map((member) => (member.id === updated.id ? updated : member)),
    }));

  const grant = async (member, months) => {
    setError("");
    try {
      showMember(await grantAccess(member, months));
    } catch (err) {
      const current = currentMember(err);
      if (current) showMember(current);
      setError(errorMessage(err, "Couldn't change access. Check your connection and try again."));
    }
  };

  const { status, members, total } = state;
  const isSearching = status !== "loading" && state.search !== search;
  const retry = () => {
    setState({ status: "loading", members: [], total: 0, search });
    setAttempt((count) => count + 1);
  };

  return (
    <MembersLayout>
      <TextField
        label="Search by name or email"
        type="search"
        autoComplete="off"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        trailing={
          isSearching && (
            <span className="grid w-11 place-items-center text-muted">
              <Spinner label="Searching" />
            </span>
          )
        }
      />
      {error && <Alert className="mt-4">{error}</Alert>}

      <Handoff
        isLoading={status === "loading"}
        label="members"
        skeleton={<MemberRowsSkeleton />}
        className="mt-4"
      >
        {status === "error" && (
          <StateMessage
            tone="error"
            title="Couldn't load members"
            action={
              <Button variant="secondary" onClick={retry}>
                Try again
              </Button>
            }
          />
        )}
        {status === "ready" && members.length === 0 && (
          <StateMessage title="No members found">Try another name or email.</StateMessage>
        )}
        {members.length > 0 && (
          <Card
            className={`px-4 transition-opacity duration-base sm:px-6 ${
              isSearching ? "opacity-50 delay-loading" : ""
            }`}
          >
            <ul aria-label="Members" className="divide-y divide-line">
              {members.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  onGrant={(months) => grant(member, months)}
                />
              ))}
            </ul>
          </Card>
        )}
        {total > members.length && (
          <p className="mt-3 text-sm text-muted">
            Showing the first {members.length} of {total}. Search to find others.
          </p>
        )}
      </Handoff>
    </MembersLayout>
  );
}
