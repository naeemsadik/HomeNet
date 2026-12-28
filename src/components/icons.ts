/**
 * The icons the app uses, each imported from its own file.
 *
 * `import { X } from "lucide-react-native"` bundles the whole library: Metro
 * does not tree-shake, and its ~1,750 icons were about a quarter of the web
 * JS bundle. Import icons from here instead. To use a new icon, add a line
 * (file names are in node_modules/lucide-react-native/dist/esm/icons). ESLint
 * blocks importing the full library.
 */
 
import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
import type CircleAlertIcon from "lucide-react-native/icons/circle-alert";

/** Same type as lucide-react-native's LucideIcon, taken from one icon file so the full library is never imported. */
export type LucideIcon = typeof CircleAlertIcon;

export type IconName =
  | "AlertCircle"
  | "AlertTriangle"
  | "Archive"
  | "ArchiveRestore"
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowUpDown"
  | "ArrowUpRight"
  | "AtSign"
  | "BadgeCheck"
  | "BarChart2"
  | "BarChart3"
  | "Bath"
  | "Bed"
  | "BedDouble"
  | "Bell"
  | "BookOpen"
  | "Bookmark"
  | "Briefcase"
  | "Building"
  | "Building2"
  | "Calculator"
  | "Calendar"
  | "CalendarCheck"
  | "Camera"
  | "Car"
  | "ChartNoAxesCombined"
  | "Check"
  | "CheckCircle2"
  | "ChevronDown"
  | "ChevronLeft"
  | "ChevronRight"
  | "CigaretteOff"
  | "CircleHelp"
  | "Clock"
  | "Clock3"
  | "Compass"
  | "Copy"
  | "Cpu"
  | "CreditCard"
  | "Database"
  | "DatabaseZap"
  | "DoorOpen"
  | "Edit"
  | "Edit3"
  | "ExternalLink"
  | "Eye"
  | "EyeOff"
  | "FileCheck"
  | "FileCheck2"
  | "FileEdit"
  | "FileText"
  | "Filter"
  | "Flag"
  | "Footprints"
  | "Globe"
  | "GraduationCap"
  | "Grid2X2"
  | "Handshake"
  | "Heart"
  | "HeartHandshake"
  | "Home"
  | "IdCard"
  | "Image"
  | "Info"
  | "KeyRound"
  | "LandPlot"
  | "Languages"
  | "Layers"
  | "LayoutDashboard"
  | "Lightbulb"
  | "LineChart"
  | "List"
  | "LoaderCircle"
  | "LocateFixed"
  | "Lock"
  | "LogOut"
  | "Mail"
  | "MapIcon"
  | "MapPin"
  | "MapPinned"
  | "Maximize"
  | "Maximize2"
  | "Menu"
  | "MessageSquare"
  | "Minus"
  | "MoreVertical"
  | "Pause"
  | "Pencil"
  | "Phone"
  | "Play"
  | "Plus"
  | "PlusCircle"
  | "Receipt"
  | "RefreshCw"
  | "Rocket"
  | "RotateCcw"
  | "Save"
  | "Search"
  | "SearchX"
  | "Send"
  | "Settings"
  | "Share2"
  | "Shield"
  | "ShieldAlert"
  | "ShieldCheck"
  | "SignpostBig"
  | "Sliders"
  | "SlidersHorizontal"
  | "Smartphone"
  | "Star"
  | "Store"
  | "Sun"
  | "Tag"
  | "Trash2"
  | "TrendingUp"
  | "Upload"
  | "User"
  | "UserCheck"
  | "UserRound"
  | "Users"
  | "Utensils"
  | "Video"
  | "Volume2"
  | "VolumeX"
  | "WalletCards"
  | "X"
  | "XCircle"
  | "Zap";

export { default as AlertCircle } from "lucide-react-native/icons/circle-alert";
export { default as AlertTriangle } from "lucide-react-native/icons/triangle-alert";
export { default as Archive } from "lucide-react-native/icons/archive";
export { default as ArchiveRestore } from "lucide-react-native/icons/archive-restore";
export { default as ArrowLeft } from "lucide-react-native/icons/arrow-left";
export { default as ArrowRight } from "lucide-react-native/icons/arrow-right";
export { default as ArrowUp } from "lucide-react-native/icons/arrow-up";
export { default as ArrowUpDown } from "lucide-react-native/icons/arrow-up-down";
export { default as ArrowUpRight } from "lucide-react-native/icons/arrow-up-right";
export { default as AtSign } from "lucide-react-native/icons/at-sign";
export { default as BadgeCheck } from "lucide-react-native/icons/badge-check";
export { default as BarChart2 } from "lucide-react-native/icons/chart-no-axes-column";
export { default as BarChart3 } from "lucide-react-native/icons/chart-column";
export { default as Bath } from "lucide-react-native/icons/bath";
export { default as Bed } from "lucide-react-native/icons/bed";
export { default as BedDouble } from "lucide-react-native/icons/bed-double";
export { default as Bell } from "lucide-react-native/icons/bell";
export { default as Bookmark } from "lucide-react-native/icons/bookmark";
export { default as BookOpen } from "lucide-react-native/icons/book-open";
export { default as Briefcase } from "lucide-react-native/icons/briefcase";
export { default as Building } from "lucide-react-native/icons/building";
export { default as Building2 } from "lucide-react-native/icons/building-2";
export { default as Calculator } from "lucide-react-native/icons/calculator";
export { default as Calendar } from "lucide-react-native/icons/calendar";
export { default as CalendarCheck } from "lucide-react-native/icons/calendar-check";
export { default as Camera } from "lucide-react-native/icons/camera";
export { default as Car } from "lucide-react-native/icons/car";
export { default as ChartNoAxesCombined } from "lucide-react-native/icons/chart-no-axes-combined";
export { default as Check } from "lucide-react-native/icons/check";
export { default as CheckCircle2 } from "lucide-react-native/icons/circle-check";
export { default as ChevronDown } from "lucide-react-native/icons/chevron-down";
export { default as ChevronLeft } from "lucide-react-native/icons/chevron-left";
export { default as ChevronRight } from "lucide-react-native/icons/chevron-right";
export { default as CigaretteOff } from "lucide-react-native/icons/cigarette-off";
export { default as CircleHelp } from "lucide-react-native/icons/circle-question-mark";
export { default as Clock } from "lucide-react-native/icons/clock";
export { default as Clock3 } from "lucide-react-native/icons/clock-3";
export { default as Compass } from "lucide-react-native/icons/compass";
export { default as Copy } from "lucide-react-native/icons/copy";
export { default as Cpu } from "lucide-react-native/icons/cpu";
export { default as CreditCard } from "lucide-react-native/icons/credit-card";
export { default as Database } from "lucide-react-native/icons/database";
export { default as DatabaseZap } from "lucide-react-native/icons/database-zap";
export { default as DoorOpen } from "lucide-react-native/icons/door-open";
export { default as Edit } from "lucide-react-native/icons/square-pen";
export { default as Edit3 } from "lucide-react-native/icons/pen-line";
export { default as ExternalLink } from "lucide-react-native/icons/external-link";
export { default as Eye } from "lucide-react-native/icons/eye";
export { default as EyeOff } from "lucide-react-native/icons/eye-off";
export { default as FileCheck } from "lucide-react-native/icons/file-check";
export { default as FileCheck2 } from "lucide-react-native/icons/file-check-corner";
export { default as FileEdit } from "lucide-react-native/icons/file-pen";
export { default as FileText } from "lucide-react-native/icons/file-text";
export { default as Filter } from "lucide-react-native/icons/funnel";
export { default as Flag } from "lucide-react-native/icons/flag";
export { default as Footprints } from "lucide-react-native/icons/footprints";
export { default as Globe } from "lucide-react-native/icons/globe";
export { default as GraduationCap } from "lucide-react-native/icons/graduation-cap";
export { default as Grid2X2 } from "lucide-react-native/icons/grid-2x2";
export { default as Handshake } from "lucide-react-native/icons/handshake";
export { default as Heart } from "lucide-react-native/icons/heart";
export { default as HeartHandshake } from "lucide-react-native/icons/heart-handshake";
export { default as Home } from "lucide-react-native/icons/house";
export { default as IdCard } from "lucide-react-native/icons/id-card";
export { default as Image } from "lucide-react-native/icons/image";
export { default as ImageOff } from "lucide-react-native/icons/image-off";
export { default as Info } from "lucide-react-native/icons/info";
export { default as KeyRound } from "lucide-react-native/icons/key-round";
export { default as LandPlot } from "lucide-react-native/icons/land-plot";
export { default as Languages } from "lucide-react-native/icons/languages";
export { default as Layers } from "lucide-react-native/icons/layers";
export { default as LayoutDashboard } from "lucide-react-native/icons/layout-dashboard";
export { default as Lightbulb } from "lucide-react-native/icons/lightbulb";
export { default as LineChart } from "lucide-react-native/icons/chart-line";
export { default as List } from "lucide-react-native/icons/list";
export { default as LoaderCircle } from "lucide-react-native/icons/loader-circle";
export { default as LocateFixed } from "lucide-react-native/icons/locate-fixed";
export { default as Lock } from "lucide-react-native/icons/lock";
export { default as LogOut } from "lucide-react-native/icons/log-out";
export { default as Mail } from "lucide-react-native/icons/mail";
export { default as MapIcon } from "lucide-react-native/icons/map";
export { default as MapPin } from "lucide-react-native/icons/map-pin";
export { default as MapPinned } from "lucide-react-native/icons/map-pinned";
export { default as Maximize } from "lucide-react-native/icons/maximize";
export { default as Maximize2 } from "lucide-react-native/icons/maximize-2";
export { default as Menu } from "lucide-react-native/icons/menu";
export { default as MessageSquare } from "lucide-react-native/icons/message-square";
export { default as Minus } from "lucide-react-native/icons/minus";
export { default as MoreVertical } from "lucide-react-native/icons/ellipsis-vertical";
export { default as Pencil } from "lucide-react-native/icons/pencil";
export { default as Phone } from "lucide-react-native/icons/phone";
export { default as Pause } from "lucide-react-native/icons/pause";
export { default as Play } from "lucide-react-native/icons/play";
export { default as Plus } from "lucide-react-native/icons/plus";
export { default as PlusCircle } from "lucide-react-native/icons/circle-plus";
export { default as Receipt } from "lucide-react-native/icons/receipt";
export { default as RefreshCw } from "lucide-react-native/icons/refresh-cw";
export { default as Rocket } from "lucide-react-native/icons/rocket";
export { default as RotateCcw } from "lucide-react-native/icons/rotate-ccw";
export { default as Save } from "lucide-react-native/icons/save";
export { default as Search } from "lucide-react-native/icons/search";
export { default as SearchX } from "lucide-react-native/icons/search-x";
export { default as Store } from "lucide-react-native/icons/store";
export { default as Send } from "lucide-react-native/icons/send";
export { default as Settings } from "lucide-react-native/icons/settings";
export { default as Share2 } from "lucide-react-native/icons/share-2";
export { default as Shield } from "lucide-react-native/icons/shield";
export { default as ShieldAlert } from "lucide-react-native/icons/shield-alert";
export { default as ShieldCheck } from "lucide-react-native/icons/shield-check";
export { default as SignpostBig } from "lucide-react-native/icons/signpost-big";
export { default as Sliders } from "lucide-react-native/icons/sliders-vertical";
export { default as SlidersHorizontal } from "lucide-react-native/icons/sliders-horizontal";
export { default as Sparkles } from "lucide-react-native/icons/sparkles";
export { default as Smartphone } from "lucide-react-native/icons/smartphone";
export { default as Star } from "lucide-react-native/icons/star";
export { default as Sun } from "lucide-react-native/icons/sun";
export { default as Tag } from "lucide-react-native/icons/tag";
export { default as Trash2 } from "lucide-react-native/icons/trash-2";
export { default as TrendingUp } from "lucide-react-native/icons/trending-up";
export { default as Upload } from "lucide-react-native/icons/upload";
export { default as User } from "lucide-react-native/icons/user";
export { default as UserCheck } from "lucide-react-native/icons/user-check";
export { default as UserRound } from "lucide-react-native/icons/user-round";
export { default as Users } from "lucide-react-native/icons/users";
export { default as Utensils } from "lucide-react-native/icons/utensils";
export { default as Video } from "lucide-react-native/icons/video";
export { default as Volume2 } from "lucide-react-native/icons/volume-2";
export { default as VolumeX } from "lucide-react-native/icons/volume-x";
export { default as WalletCards } from "lucide-react-native/icons/wallet-cards";
export { default as X } from "lucide-react-native/icons/x";
export { default as XCircle } from "lucide-react-native/icons/circle-x";
export { default as Zap } from "lucide-react-native/icons/zap";

export interface IconProps extends SvgProps {
  size?: number;
  color?: string;
}

export const Facebook = ({
  size = 24,
  color = "currentColor",
  ...props
}: IconProps) =>
  React.createElement(
    Svg,
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...props,
    },
    React.createElement(Path, {
      d: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
    })
  );

export const Linkedin = ({
  size = 24,
  color = "currentColor",
  ...props
}: IconProps) =>
  React.createElement(
    Svg,
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...props,
    },
    React.createElement(Path, {
      d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z",
    }),
    React.createElement(Path, { d: "M2 9h4v12H2z" }),
    React.createElement(Path, { d: "M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" })
  );

export const Youtube = ({
  size = 24,
  color = "currentColor",
  ...props
}: IconProps) =>
  React.createElement(
    Svg,
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...props,
    },
    React.createElement(Path, {
      d: "M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17",
    }),
    React.createElement(Path, { d: "m10 15 5-3-5-3z", fill: color })
  );

export { Linkedin as LinkedIn, Youtube as YouTube };
export { default as Wifi } from "lucide-react-native/icons/wifi";
export { default as WifiOff } from "lucide-react-native/icons/wifi-off";
