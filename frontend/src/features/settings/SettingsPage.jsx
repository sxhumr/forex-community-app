import { Link, useSearchParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import GlideHighlight from "../../components/ui/GlideHighlight";
import Icon from "../../components/ui/Icon";
import PageHeader from "../../components/ui/PageHeader";
import { SECTIONS } from "./sections";
import { useMockSettings } from "./settingsMock";
import { ComingSoon } from "./SettingsRows";

function SettingsSection({ id, title, isMock, mock, className, ...section }) {
  const Content = section.Content;
  return (
    <section aria-labelledby={`settings-${id}`} className={`arrive ${className}`}>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
        <h2 id={`settings-${id}`} className="text-lg font-bold">
          {title}
        </h2>
        {isMock && <ComingSoon />}
      </div>
      {isMock && (
        <p className="mb-3 px-1 text-sm text-muted">
          This is a preview. Changes here do nothing yet and aren&apos;t saved.
        </p>
      )}
      <Card className="divide-y divide-line overflow-hidden">
        <Content {...mock} />
      </Card>
    </section>
  );
}

/**
 * From `lg` up, a section menu sits beside the chosen section, which lives in
 * the URL (/settings?section=appearance). Smaller screens stack every section.
 */
export default function SettingsPage() {
  const [searchParams] = useSearchParams();
  const mock = useMockSettings();
  const active = SECTIONS.find(({ id }) => id === searchParams.get("section")) ?? SECTIONS[0];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Settings" />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <nav aria-label="Settings sections" className="relative hidden space-y-0.5 lg:block">
            <GlideHighlight activeKey={active.id} className="bg-raised" />
            {SECTIONS.map(({ id, title, icon }) => (
              <Link
                key={id}
                to={`?section=${id}`}
                replace
                aria-current={id === active.id ? "page" : undefined}
                className={`pressable relative flex min-h-11 items-center gap-3 rounded-control px-3 font-medium hover:text-fg ${
                  id === active.id ? "text-fg" : "text-muted"
                }`}
              >
                <Icon name={icon} />
                {title}
              </Link>
            ))}
          </nav>

          <div className="space-y-7 lg:space-y-0">
            {SECTIONS.map((section) => (
              <SettingsSection
                key={section.id}
                {...section}
                mock={mock}
                className={section.id === active.id ? "" : "lg:hidden"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
