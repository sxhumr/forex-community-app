import PageHeader from "../../components/ui/PageHeader";

export default function MembersLayout({ children }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Members">
          Paid members can open Private team updates, Live signals and Full trading course. Extra
          months are added to any time left. Removing access can take up to 5 minutes for someone
          who is online.
        </PageHeader>
        {children}
      </div>
    </div>
  );
}
