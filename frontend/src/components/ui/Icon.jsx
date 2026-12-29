// Direct imports, because the package root makes the dev server load every icon
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { BellIcon } from "@phosphor-icons/react/dist/csr/Bell";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { ChatCircleIcon } from "@phosphor-icons/react/dist/csr/ChatCircle";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { DevicesIcon } from "@phosphor-icons/react/dist/csr/Devices";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlashIcon } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { KeyIcon } from "@phosphor-icons/react/dist/csr/Key";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { MinusIcon } from "@phosphor-icons/react/dist/csr/Minus";
import { MonitorIcon } from "@phosphor-icons/react/dist/csr/Monitor";
import { MoonIcon } from "@phosphor-icons/react/dist/csr/Moon";
import { PaletteIcon } from "@phosphor-icons/react/dist/csr/Palette";
import { PaperclipIcon } from "@phosphor-icons/react/dist/csr/Paperclip";
import { PaperPlaneRightIcon } from "@phosphor-icons/react/dist/csr/PaperPlaneRight";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";

const ICONS = {
  account: UserIcon,
  back: CaretLeftIcon,
  bell: BellIcon,
  chart: ChartLineUpIcon,
  chat: ChatCircleIcon,
  close: XIcon,
  devices: DevicesIcon,
  down: ArrowDownIcon,
  expand: CaretDownIcon,
  file: FileIcon,
  hide: EyeSlashIcon,
  key: KeyIcon,
  library: BooksIcon,
  lock: LockIcon,
  logout: SignOutIcon,
  members: UsersIcon,
  minus: MinusIcon,
  monitor: MonitorIcon,
  moon: MoonIcon,
  next: CaretRightIcon,
  palette: PaletteIcon,
  paperclip: PaperclipIcon,
  plus: PlusIcon,
  send: PaperPlaneRightIcon,
  settings: GearIcon,
  shield: ShieldCheckIcon,
  show: EyeIcon,
  spinner: CircleNotchIcon,
  sun: SunIcon,
  trash: TrashIcon,
  up: ArrowUpIcon,
};

/** Decorative icon. Put the accessible name on the control around it. */
export default function Icon({ name, className = "h-5 w-5" }) {
  const Glyph = ICONS[name];
  return <Glyph aria-hidden="true" className={`shrink-0 ${className}`} />;
}
