import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Route, Users, Clock } from "lucide-react";

export default function RouteStatus({ routes, buses }) {
  const getRouteStats = (routeNumber) => {
    const routeBuses = buses.filter(bus => bus.route_number === routeNumber);
    const totalPassengers = routeBuses.reduce((sum, bus) => sum + (bus.passenger_count || 0), 0);
    const avgDelay = routeBuses.length > 0 
      ? routeBuses.reduce((sum, bus) => sum + (bus.delay_minutes || 0), 0) / routeBuses.length 
      : 0;
    
    return {
      busCount: routeBuses.length,
      passengers: totalPassengers,
      avgDelay: Math.round(avgDelay)
    };
  };

  return (
    <Card className="border border-gray-200/80 bg-white/70">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Route className="w-4 h-4 text-blue-600" />
          Route Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {routes.slice(0, 4).map((route) => {
            const stats = getRouteStats(route.route_number);
            return (
              <div key={route.id} className="p-3 bg-gray-50/80 rounded-md border border-gray-200/60">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: route.color }}
                    ></div>
                    <Badge variant="secondary" className="text-xs">
                      {route.route_number}
                    </Badge>
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {route.route_name}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{stats.passengers}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {stats.avgDelay === 0 ? "On time" : 
                         stats.avgDelay > 0 ? `+${stats.avgDelay}m` : `${stats.avgDelay}m`}
                      </span>
                    </div>
                  </div>
                  <div className="text-gray-500">
                    {stats.busCount} buses
                  </div>
                </div>
              </div>
            );
          })}
          
          {routes.length === 0 && (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">No active routes</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}