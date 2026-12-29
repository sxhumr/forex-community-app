import {
  Account,
  Appearance,
  ChatPreferences,
  Notifications,
  Profile,
  Security,
} from "./SectionContent";

/** `isMock` sections show working controls that aren't connected to anything yet. */
export const SECTIONS = [
  { id: "profile", title: "Profile", icon: "account", Content: Profile },
  { id: "appearance", title: "Appearance", icon: "palette", Content: Appearance },
  { id: "notifications", title: "Notifications", icon: "bell", Content: Notifications, isMock: true },
  { id: "chat", title: "Chat preferences", icon: "chat", Content: ChatPreferences, isMock: true },
  { id: "security", title: "Privacy and security", icon: "shield", Content: Security },
  { id: "account", title: "Account", icon: "logout", Content: Account },
];
