import SegmentedControl from "../../components/ui/SegmentedControl";
import { useTheme } from "./theme";

const OPTIONS = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "monitor" },
];

/** Icons only unless `showLabels` is set. */
export default function ThemeToggle({ showLabels }) {
  const { preference, setPreference } = useTheme();

  return (
    <SegmentedControl
      legend="Theme"
      options={OPTIONS}
      value={preference}
      onChange={setPreference}
      showLabels={showLabels}
    />
  );
}
