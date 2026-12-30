import Page from "../../components/ui/Page";

// "5 minutes" is RECHECK_MS in the API's socket/socket.js
const DESCRIPTION =
  "Paid members can open Private team updates, Live signals and Full trading course. Extra months are added to any time left. Removing access can take up to 5 minutes for someone who is online.";

export default function MembersLayout({ children }) {
  return (
    <Page title="Members" description={DESCRIPTION} width="narrow">
      {children}
    </Page>
  );
}
