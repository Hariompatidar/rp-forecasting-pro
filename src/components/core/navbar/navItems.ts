import {
  Home,
  Bell,
  Settings,
  Factory,
  User2,
  CloudSun,
  LineChart,
  NotepadText,
  Gauge,
  Map,
  Layers,
  GitBranch,
  Users,
  Zap,
} from "lucide-react";

export interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  permissions?: string[];
  children?: NavItem[];
}

export const topNavItems: NavItem[] = [
  {
    name: "Home",
    path: "/home",
    icon: Home,
    color: "text-blue-500",
    permissions: ["view_home_tab"],
  },
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: Gauge,
    color: "text-green-500",
    permissions: ["view_dashboard_tab"],
  },
  {
    name: "Discom",
    path: "/discom",
    icon: Factory,
    color: "text-purple-500",
    permissions: ["view_discom_tab"],
  },
  {
    name: "Circle",
    path: "/circle",
    icon: Map,
    color: "text-indigo-500",
    permissions: ["view_circle_tab"],
  },
  {
    name: "Division",
    path: "/division",
    icon: Layers,
    color: "text-orange-500",
    permissions: ["view_division_tab"],
  },
  {
    name: "Sub division",
    path: "/sub-division",
    icon: GitBranch,
    color: "text-pink-500",
    permissions: ["view_subdivision_tab"],
  },
  {
    name: "Feeder",
    path: "/feeder",
    icon: Zap,
    color: "text-yellow-500",
    permissions: ["view_feeder_tab"],
  },
  {
    name: "Consumer",
    path: "/consumer",
    icon: User2,
    color: "text-cyan-500",
    permissions: ["view_consumer_tab"],
  },
  {
    name: "Consumer data",
    path: "/consumer-data",
    icon: NotepadText,
    color: "text-emerald-500",
    permissions: ["view_consumer_data_tab"],
  },
  {
    name: "Forecast",
    path: "/forecast",
    icon: LineChart,
    color: "text-red-500",
    permissions: ["view_forecast_tab"],
  },
  // {
  //   name: "Weather",
  //   path: "/weather",
  //   icon: CloudSun,
  //   color: "text-amber-500",
  //   permissions: ["view_weather_tab"],
  // },
  {
    name: "Users",
    path: "/users",
    icon: Users,
    color: "text-violet-500",
    permissions: ["view_users_tab"],
  },
];

export const bottomNavItems: NavItem[] = [
  {
    name: "Notifications",
    path: "/notifications",
    icon: Bell,
    color: "text-rose-500",
    permissions: ["view_notifications_tab"],
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
    color: "text-gray-500",
    permissions: ["view_settings_tab"],
  },
];