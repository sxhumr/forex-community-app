import ThemeToggle from "../../app/theme/ThemeToggle";
import Alert from "../../components/ui/Alert";
import DigitalRain from "./DigitalRain";

/**
 * Shared layout for register, verify and login. On phones the rain is a band
 * above the form; from `lg` up it fills the space beside a full-height panel.
 */
export default function AuthLayout({ title, description, error, children, footer }) {
  return (
    <>
      <div className="auth-backdrop relative flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(28rem,34rem)]">
        {/* Fixed, so the rain stays still while the page moves */}
        <DigitalRain className="fixed inset-x-0 top-0 h-lvh w-full" />

        <div className="relative flex min-h-36 flex-1 items-center justify-center p-6">
          <p className="border border-accent bg-bg px-4 py-2 font-mono text-xl font-semibold tracking-[0.3em] text-accent sm:text-3xl lg:px-8 lg:py-4 lg:text-4xl">
            CR MATRIX
          </p>
        </div>

        <main className="relative flex flex-col border-t border-accent/40 bg-surface px-5 py-6 sm:px-10 lg:justify-center lg:border-l lg:border-t-0 lg:px-12">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-6 flex items-start justify-between gap-4">
              <h1 className="font-mono text-2xl font-bold sm:text-3xl">
                <span aria-hidden="true" className="text-accent">
                  &gt;{" "}
                </span>
                {title}
              </h1>
              <ThemeToggle />
            </div>
            {description && <p className="mb-6 text-muted">{description}</p>}
            {error && <Alert className="mb-5">{error}</Alert>}
            {children}
            {footer && <p className="mt-6 text-sm text-muted">{footer}</p>}
          </div>
        </main>
      </div>
      <div aria-hidden="true" className="keyboard-spacer relative bg-surface" />
    </>
  );
}
