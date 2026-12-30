import { useCallback, useState } from "react";
import Alert from "../../components/ui/Alert";
import Card from "../../components/ui/Card";
import Handoff from "../../components/ui/Handoff";
import LoadError from "../../components/ui/LoadError";
import Spinner from "../../components/ui/Spinner";
import StateMessage from "../../components/ui/StateMessage";
import TextField from "../../components/ui/TextField";
import { useLoad } from "../../hooks/useLoad";
import { errorMessage } from "../../services/http";
import MemberRow from "./MemberRow";
import MembersLayout from "./MembersLayout";
import { MemberRowsSkeleton } from "./MembersSkeleton";
import { currentMember, fetchMembers, grantAccess } from "./membersApi";

const SEARCH_DELAY_MS = 300;
const NO_MEMBERS = { members: [], total: 0 };

/** Admins search for a member here, then add or remove paid access. */
export default function MembersPage() {
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const load = useCallback((signal) => fetchMembers(search, signal), [search]);
  const { status, data, isUpdating, retry, updateData } = useLoad(load, {
    delayMs: search ? SEARCH_DELAY_MS : 0,
  });
  const { members, total } = data ?? NO_MEMBERS;

  const showMember = (updated) =>
    updateData((current) => ({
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

  return (
    <MembersLayout>
      <TextField
        label="Search by name or email"
        type="search"
        autoComplete="off"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        trailing={
          isUpdating && (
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
        {status === "error" && <LoadError title="Couldn't load members" onRetry={retry} />}
        {status === "ready" && members.length === 0 && (
          <StateMessage title="No members found">Try another name or email.</StateMessage>
        )}
        {members.length > 0 && (
          <Card
            className={`px-4 transition-opacity duration-base sm:px-6 ${
              isUpdating ? "opacity-50 delay-loading" : ""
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
