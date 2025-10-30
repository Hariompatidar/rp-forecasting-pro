import React from "react";
import Login from "../pages/Login";
import HomeLayout from "../layout/HomeLayout";
import DashboardLayout from "../layout/DashboardLayout";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import HomeScreen from "../pages/HomeScreen";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import Feeder from "../pages/Feeder";
import Consumer from "../pages/Consumer";
import ConsumerData from "../pages/ConsumerData";
import ConsumerLayout from "../layout/ConsumerLayout";
import Overview from "../pages/consumer-details/Overview";
import ConsumerForecasting from "../pages/consumer-details/ConsumerForecasting";
import ConsumerUpload from "../pages/consumer-details/ConsumerUpload";
import ConsumerSettings from "../pages/consumer-details/ConsumerSettings";
import ConsumerDataAndCharts from "../pages/consumer-details/ConsumerDataAndCharts";
import Forecast from "../pages/Forecast";
import Home from "../pages/Home";

export interface RouteConfig {
  path: string;
  element: React.ComponentType | string;
  isNeutral?: boolean;
  isPublic?: boolean;
  permissionsRequired?: string[];
  children?: RouteConfig[];
}

export const routesConfig: RouteConfig[] = [
  {
    path: "/",
    element: HomeScreen,
    isNeutral: true,
    isPublic: false,
    permissionsRequired: [""],
    children: undefined,
  },
  {
    path: "/auth",
    element: HomeLayout,
    isNeutral: false,
    isPublic: true,
    permissionsRequired: [],
    children: [
      {
        path: "login",
        element: Login,
        isNeutral: false,
        isPublic: true,
        permissionsRequired: [],
        children: undefined,
      },
      {
        path: "forgot-password",
        element: ForgotPassword,
        isNeutral: false,
        isPublic: true,
        permissionsRequired: [],
        children: undefined,
      },
      {
        path: "reset-password/:token",
        element: ResetPassword,
        isNeutral: false,
        isPublic: true,
        permissionsRequired: [],
        children: undefined,
      },
    ],
  },
  {
    path: "",
    element: DashboardLayout,
    isNeutral: false,
    isPublic: false,
    permissionsRequired: [],
    children: [
      // {
      //   path: "/home",
      //   element: Home,
      //   isNeutral: false,
      //   isPublic: false,
      //   permissionsRequired: [],
      //   children: undefined,
      // },
      {
        path: "/dashboard",
        element: Dashboard,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_dashboard_tab"],
        children: undefined,
      },
      {
        path: "/profile",
        element: Profile,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: [],
        children: undefined,
      },
      {
        path: "/feeder",
        element: Feeder,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_feeder_tab"],
        children: undefined,
      },
      {
        path: "/consumer",
        element: Consumer,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_consumer_tab"],
        children: undefined,
      },
      {
        path: "/consumer-data",
        element: ConsumerData,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_consumer_data_tab"],
        children: undefined,
      },
      {
        path: "/consumer",
        element: ConsumerLayout,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_consumer_tab"],
        children: [
          {
            path: ":id",
            element: Overview,
            isNeutral: false,
            isPublic: false,
            permissionsRequired: [],
            children: undefined,
          },
          {
            path: ":id/consumer-data-and-charts",
            element: ConsumerDataAndCharts,
            isNeutral: false,
            isPublic: false,
            permissionsRequired: [],
            children: undefined,
          },
          {
            path: ":id/consumer-forecasting",
            element: ConsumerForecasting,
            isNeutral: false,
            isPublic: false,
            permissionsRequired: [],
            children: undefined,
          },
          {
            path: ":id/consumer-upload",
            element: ConsumerUpload,
            isNeutral: false,
            isPublic: false,
            permissionsRequired: [],
            children: undefined,
          },
          {
            path: ":id/consumer-settings",
            element: ConsumerSettings,
            isNeutral: false,
            isPublic: false,
            permissionsRequired: [],
            children: undefined,
          },
        ],
      },
      {
        path: "/forecast",
        element: Forecast,
        isNeutral: false,
        isPublic: false,
        permissionsRequired: ["view_forecast_tab"],
        children: undefined,
      },
      // {
      //   path: "/dashboard",
      //   element: Dashboard,
      //   isNeutral: false,
      //   isPublic: false,
      //   permissionsRequired: ["view_dashboard"],
      //   children: undefined,
      // },
    ],
  },
];