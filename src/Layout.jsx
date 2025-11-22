// src/Layout.jsx
import React from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { createPageUrl } from "./utils";
import {
  MapPin,
  Route,
  Clock,
  AlertTriangle,
  Settings,
  Bus,
  Navigation,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  // SidebarGroup,
  // SidebarGroupContent,
  SidebarMenu,
  // SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "./components/ui/sidebar";

const navigationItems = [
  {
    title: "Live Map",
    url: createPageUrl("Dashboard"),
    icon: MapPin,
    description: "Real-time tracking",
  },
  {
    title: "Route Planner",
    url: createPageUrl("RoutePlanner"),
    icon: Route,
    description: "Plan your journey",
  },
  {
    title: "Timetables",
    url: createPageUrl("Timetables"),
    icon: Clock,
    description: "Schedules & times",
  },
  {
    title: "Service Alerts",
    url: createPageUrl("Alerts"),
    icon: AlertTriangle,
    description: "Disruptions & updates",
  },
];

const adminNavItem = {
  title: "Admin",
  url: createPageUrl("Admin"),
  icon: Settings,
  description: "Manage app data",
};

export default function Layout() {
  const location = useLocation();

  return (
    <SidebarProvider>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Segoe+UI:wght@400;600;700&display=swap');

        :root {
          --transport-primary: #0078d4;
          --transport-secondary: #107c10;
          --transport-warning: #ffb900;
          --transport-danger: #d83b01;
          --transport-surface: #ffffff;
          --transport-background: #f3f3f3;
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.8);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          backdrop-filter: blur(20px) saturate(180%);
          border: 1px solid rgba(225, 225, 225, 0.3);
        }

        .windows-shadow {
          box-shadow: 0 1px 2px rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.05);
        }

        .route-shadow {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        body {
          font-family: 'Segoe UI', 'Segoe UI Variable', -apple-system, BlinkMacSystemFont, sans-serif;
          background: var(--transport-background);
        }
      `}</style>

      <div className="min-h-screen flex w-full">
        <Sidebar className="border-r-0 bg-gray-50 w-64">
          <SidebarHeader className="px-4 py-4 border-b border-gray-200/50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">CityTransit</h2>
                <p className="text-gray-500 text-xs">Live Tracking</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="flex flex-col h-full p-4">
            {/* Navigation Menu */}
            <div className="flex-1">
              <SidebarMenu className="space-y-3">
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <Link
                      to={item.url}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transform transition-all duration-300
                        ${
                          location.pathname === item.url
                            ? "bg-blue-600 text-white shadow-lg scale-105"
                            : "bg-white text-gray-700 shadow-sm hover:scale-105 hover:shadow-md"
                        }
                      `}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{item.title}</div>
                        <div
                          className={`text-xs ${
                            location.pathname === item.url
                              ? "text-blue-100"
                              : "text-gray-500"
                          }`}
                        >
                          {item.description}
                        </div>
                      </div>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </div>

            {/* Bottom sections */}
            <div className="space-y-4">
              {/* System Status Island */}
              <div className="glass-effect rounded-lg p-3 windows-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 text-sm">
                      System Online
                    </div>
                    <div className="text-gray-600 text-xs">
                      All services operational
                    </div>
                  </div>
                  <div className="w-6 h-6 bg-green-100 rounded-md flex items-center justify-center flex-shrink-0">
                    <Navigation className="w-3 h-3 text-green-600" />
                  </div>
                </div>
              </div>

              {/* Admin Section */}
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link
                    to={adminNavItem.url}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transform transition-all duration-300
                      ${
                        location.pathname === adminNavItem.url
                          ? "bg-purple-600 text-white shadow-lg scale-105"
                          : "bg-white text-gray-700 shadow-sm hover:scale-105 hover:shadow-md"
                      }
                    `}
                  >
                    <adminNavItem.icon className="w-5 h-5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">
                        {adminNavItem.title}
                      </div>
                      <div
                        className={`text-xs ${
                          location.pathname === adminNavItem.url
                            ? "text-purple-100"
                            : "text-gray-500"
                        }`}
                      >
                        {adminNavItem.description}
                      </div>
                    </div>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
            </div>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-gray-200/50">
            <div className="glass-effect rounded-lg p-3 windows-shadow">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-gray-600 font-bold text-sm">G</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">
                    Guest User
                  </p>
                  <p className="text-gray-500 text-xs truncate">Transit Rider</p>
                </div>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col bg-gray-100">
          <header className="glass-effect border-b border-gray-200/60 px-6 py-3 md:hidden sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-200/70 p-2 rounded-md transition-colors" />
              <h1 className="text-lg font-semibold text-gray-900">
                CityTransit
              </h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {/* IMPORTANT: use Outlet for nested routes */}
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
