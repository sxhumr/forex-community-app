import PageHeader from "./PageHeader";

const WIDTHS = {
  narrow: "max-w-4xl px-4",
  medium: "max-w-5xl px-4",
  wide: "max-w-7xl px-4",
  full: "max-w-[100rem] px-3",
};

/** A scrolling page with a title. Chat has its own layout. */
export default function Page({ title, description, width = "wide", children }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className={`mx-auto py-6 sm:px-6 sm:py-8 ${WIDTHS[width]}`}>
        <PageHeader title={title}>{description}</PageHeader>
        {children}
      </div>
    </div>
  );
}
