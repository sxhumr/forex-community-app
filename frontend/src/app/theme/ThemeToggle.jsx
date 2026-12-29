import SegmentedControl from "../../components/ui/SegmentedControl";
import { useTheme } from "./theme";

const OPTIONS = [
  { value: "light", label: "Light theme", icon: "sun" },
  { value: "dark", label: "Dark theme", icon: "moon" },
  { value: "system", label: "System theme", icon: "monitor" },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <SegmentedControl
      legend="Theme"
      options={OPTIONS}
      value={preference}
      onChange={setPreference}
    />
  );
}
