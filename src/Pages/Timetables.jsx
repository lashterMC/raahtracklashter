import React, { useState, useEffect } from "react";
import { BusRoute, BusStop } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Clock, Search, Route, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function Timetables() {
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [routeData, stopData] = await Promise.all([
        BusRoute.list(),
        BusStop.list()
      ]);
      setRoutes(Array.isArray(routeData) ? routeData : []);
      setStops(Array.isArray(stopData) ? stopData : []);
    } catch (err) {
      console.error("Error loading timetable data:", err);
      setRoutes([]);
      setStops([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRoutes = routes.filter(route =>
    route.route_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.route_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Generate mock timetable data
  const generateTimetable = (route) => {
    const times = [];
    const startHour = 6;
    const endHour = 22;
    const frequency = route.frequency_minutes || 15;

    for (let hour = startHour; hour <= endHour; hour++) {
      for (let minute = 0; minute < 60; minute += frequency) {
        if (hour === endHour && minute > 0) break;
        times.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
      }
    }
    return times;
  };

  const getRouteStops = (route) => {
    return route.stops?.map(stopId => 
      stops.find(stop => stop.stop_id === stopId)
    ).filter(Boolean) || [];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bus Timetables
          </h1>
          <p className="text-gray-600">
            View schedules and departure times for all routes
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Routes List */}
          <div className="lg:col-span-1">
            <Card className="route-shadow border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Route className="w-5 h-5 text-blue-600" />
                  Routes
                </CardTitle>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search routes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {filteredRoutes.map((route) => (
                    <button
                      key={route.id}
                      onClick={() => setSelectedRoute(route)}
                      className={`w-full p-4 text-left border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        selectedRoute?.id === route.id ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{ backgroundColor: route.color }}
                        ></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {route.route_number}
                            </Badge>
                            <span className="font-semibold text-gray-900 truncate">
                              {route.route_name}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            Every {route.frequency_minutes || 15} minutes
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timetable Display */}
          <div className="lg:col-span-2">
            {selectedRoute ? (
              <Card className="route-shadow border-0">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3">
                      <div 
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: selectedRoute.color }}
                      ></div>
                      Route {selectedRoute.route_number} - {selectedRoute.route_name}
                    </CardTitle>
                    <Badge variant="outline" className="gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(), 'MMM d, yyyy')}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {selectedRoute.direction === 'inbound' ? 'Inbound' : 'Outbound'} • 
                    Operating hours: {selectedRoute.operating_hours?.start || '6:00'} - {selectedRoute.operating_hours?.end || '22:00'}
                  </p>
                </CardHeader>
                <CardContent>
                  {/* Route Stops */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">Route Stops</h3>
                    <div className="flex flex-wrap gap-2">
                      {getRouteStops(selectedRoute).map((stop, index) => (
                        <Badge key={stop.id} variant="outline" className="text-xs">
                          {index + 1}. {stop.stop_name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Departure Times */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Departure Times
                    </h3>
                    <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-10 gap-2">
                      {generateTimetable(selectedRoute).map((time, index) => (
                        <div
                          key={index}
                          className="p-2 text-center bg-gray-50 rounded-lg text-sm font-mono"
                        >
                          {time}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="text-blue-900 font-medium mb-1">Schedule Information</p>
                        <ul className="text-blue-700 text-xs space-y-0.5">
                          <li>• Times shown are scheduled departures from first stop</li>
                          <li>• Actual times may vary due to traffic conditions</li>
                          <li>• Check live arrivals for real-time updates</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="h-96 flex items-center justify-center">
                <CardContent className="text-center">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Select a Route
                  </h3>
                  <p className="text-gray-600">
                    Choose a route from the list to view its timetable
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
