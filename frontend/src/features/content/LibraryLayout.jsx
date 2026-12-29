import PageHeader from "../../components/ui/PageHeader";

export default function LibraryLayout({ children }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Library">
          Course files open here for viewing only. Each page shows your name, ID and the time.
        </PageHeader>
        {children}
      </div>
    </div>
  );
}
