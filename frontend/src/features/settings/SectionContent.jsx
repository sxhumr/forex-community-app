import ThemeToggle from "../../app/theme/ThemeToggle";
import SegmentedControl from "../../components/ui/SegmentedControl";
import Avatar from "../account/Avatar";
import { useSession } from "../auth/session";
import { SettingsAction, SettingsRow, SettingsSwitch } from "./SettingsRows";

const DENSITIES = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

export function Profile() {
  const { session } = useSession();
  return (
    <>
      <div className="flex items-center gap-4 px-4 py-5 sm:px-5">
        <Avatar name={session.username} className="h-16 w-16 text-2xl" />
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{session.username}</p>
          <p className="text-sm text-muted">Your avatar uses your initial.</p>
        </div>
      </div>
      <SettingsRow label="Display name" value="Not set" isMock />
      <SettingsRow label="Username" value={session.username} />
      <SettingsRow label="Email" value={session.email ?? "Shows after your next login"} />
    </>
  );
}

export const Appearance = () => (
  <SettingsRow label="Theme" hint="System follows your device. Saved in this browser.">
    <div className="w-full sm:w-auto">
      <ThemeToggle showLabels />
    </div>
  </SettingsRow>
);

export const Notifications = ({ values, setValue }) => (
  <>
    <SettingsSwitch
      label="Messages"
      hint="New messages in your channels"
      checked={values.notifyMessages}
      onChange={(value) => setValue("notifyMessages", value)}
    />
    <SettingsSwitch
      label="Announcements"
      hint="News from the CR Matrix team"
      checked={values.notifyAnnouncements}
      onChange={(value) => setValue("notifyAnnouncements", value)}
    />
    <SettingsSwitch
      label="New library content"
      hint="When a course file is added"
      checked={values.notifyLibrary}
      onChange={(value) => setValue("notifyLibrary", value)}
    />
  </>
);

export const ChatPreferences = ({ values, setValue }) => (
  <>
    <SettingsSwitch
      label="Enter to send"
      hint="When off, Enter adds a new line"
      checked={values.enterToSend}
      onChange={(value) => setValue("enterToSend", value)}
    />
    <SettingsRow label="Message density" hint="Space between messages">
      <div className="w-full sm:w-auto">
        <SegmentedControl
          legend="Message density"
          options={DENSITIES}
          value={values.messageDensity}
          onChange={(value) => setValue("messageDensity", value)}
        />
      </div>
    </SettingsRow>
  </>
);

export const Security = () => (
  <>
    <SettingsRow icon="key" label="Change password" isMock />
    <SettingsRow icon="devices" label="Active sessions" hint="See where you're logged in" isMock />
  </>
);

export function Account() {
  const { signOut } = useSession();
  return <SettingsAction icon="logout" label="Sign out" onClick={signOut} />;
}
