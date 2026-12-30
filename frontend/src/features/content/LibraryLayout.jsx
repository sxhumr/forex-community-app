import Page from "../../components/ui/Page";

export default function LibraryLayout({ children }) {
  return (
    <Page
      title="Library"
      description="Course files open here for viewing only. Each page shows your name, ID and the time."
    >
      {children}
    </Page>
  );
}
