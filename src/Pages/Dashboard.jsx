import React, { useState, useEffect } from "react";
import { BusRoute, BusStop, Bus, ServiceAlert } from "../entities/all";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { 
  MapPin, 
  Clock, 
  Search, 
  Navigation, 
  Bus as BusIcon,
  AlertCircle,
  Users,
  Route,
  Zap
} from "lucide-react";

import QuickActions from "../components/dashboard/QuickActions";
import LiveArrivals from "../components/dashboard/LiveArrivals";
import RouteStatus from "../components/dashboard/RouteStatus";
import NearbyStops from "../components/dashboard/NearbyStops";

export default function Dashboard() {
  const [buses, setBuses] = useState([]);
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedStop, setSelectedStop] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Default center for Kolkata, India
  const defaultCenter = [22.5726, 88.3639]; // Kolkata coordinates

  useEffect(() => {
    loadTransitData();
    getUserLocation();
    
    // Simulate real-time updates every 30 seconds
    const interval = setInterval(loadTransitData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadTransitData = async () => {
    setIsLoading(true);
    try {
      const [busData, stopData, routeData, alertData] = await Promise.all([
        Bus.list(),
        BusStop.list(),
        BusRoute.list(),
        ServiceAlert.list() // ✅ FIXED
      ]);

      setBuses(busData);
      setStops(stopData);
      setRoutes(routeData);

      const activeAlerts = alertData.filter(a => a.is_active); // ✅ FIXED
      setAlerts(activeAlerts);
    } catch (err) {
      console.error("Error loading transit data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([
            position.coords.latitude,
            position.coords.longitude
          ]);
        },
        (error) => {
          console.log("Geolocation error:", error);
        }
      );
    }
  };

  // Function to create realistic road-following routes
  const createRoadRoute = (routeStops) => {
    if (routeStops.length < 2) return [];

    const roadRoutes = [];
    for (let i = 0; i < routeStops.length - 1; i++) {
      const start = routeStops[i];
      const end = routeStops[i + 1];
      const waypoints = generateRoadWaypoints(start, end);
      roadRoutes.push(...waypoints);
    }
    return roadRoutes;
  };

  const generateRoadWaypoints = (start, end) => {
    const waypoints = [[start.latitude, start.longitude]];
    const latDiff = end.latitude - start.latitude;
    const lonDiff = end.longitude - start.longitude;
    const totalDistance = Math.sqrt(latDiff**2 + lonDiff**2);
    const segmentLength = 0.0005; 
    const numSegments = Math.max(2, Math.ceil(totalDistance / segmentLength));

    const noiseAmount = totalDistance * 0.1; 
    const freq1 = Math.PI * (Math.random() * 4 + 2);
    const freq2 = Math.PI * (Math.random() * 10 + 5);
    const amp1 = noiseAmount * 0.7;
    const amp2 = noiseAmount * 0.3;

    for (let i = 1; i < numSegments; i++) {
      const fraction = i / numSegments;
      const baseLat = start.latitude + latDiff * fraction;
      const baseLon = start.longitude + lonDiff * fraction;

      const perpLat = -lonDiff;
      const perpLon = latDiff;
      const norm = Math.sqrt(perpLat**2 + perpLon**2);
      const normalizedPerpLat = (norm > 0) ? perpLat / norm : 0;
      const normalizedPerpLon = (norm > 0) ? perpLon / norm : 0;

      const jitter = amp1 * Math.sin(fraction * freq1) + amp2 * Math.sin(fraction * freq2);
      const newLat = baseLat + normalizedPerpLat * jitter;
      const newLon = baseLon + normalizedPerpLon * jitter;

      waypoints.push([newLat, newLon]);
    }

    waypoints.push([end.latitude, end.longitude]);
    return waypoints;
  };

  const filteredStops = stops.filter(stop => 
    (stop.stop_name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
    (stop.address?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  );

  const activeRoutes = routes.filter(route => route.is_active);
  const activeBuses = buses.filter(bus => bus.status === "in_service");

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header with Search */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                Live Transit Map
              </h1>
              <p className="text-gray-600 text-sm">
                Real-time bus locations and arrival predictions
              </p>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  placeholder="Search stops, routes, or addresses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <Button 
                variant="outline"
                onClick={getUserLocation}
                className="bg-white"
              >
                <Navigation className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Map Section */}
        <div className="flex-1 relative">
          <div className="absolute inset-0 z-0">
            <MapContainer
              center={userLocation || defaultCenter}
              zoom={13}
              className="h-full w-full"
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              
              {/* Bus Stops */}
              {filteredStops
                .filter(stop => stop.latitude != null && stop.longitude != null) // ✅ FIX
                .map((stop) => (
                <Marker
                  key={stop.id}
                  position={[stop.latitude, stop.longitude]}
                  eventHandlers={{
                    click: () => setSelectedStop(stop)
                  }}
                >
                  <Popup>
                    <div className="min-w-48">
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {stop.stop_name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">{stop.address}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Route className="w-3 h-3 text-blue-600" />
                          <span className="text-xs text-gray-500">Routes:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(stop.routes ?? []).map((routeNum, idx) => ( // ✅ FIX
                            <Badge 
                              key={`${stop.id}-${routeNum}-${idx}`}
                              variant="secondary"
                              className="text-xs bg-blue-100 text-blue-800"
                            >
                              {routeNum}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="flex items-center gap-2 mt-3">
                          <Clock className="w-3 h-3 text-green-600" />
                          <span className="text-xs font-medium text-green-600">
                            Next arrival: 3 min
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Active Buses */}
              {activeBuses
                .filter(bus => bus.latitude != null && bus.longitude != null) // ✅ FIX
                .map((bus) => (
                <Marker
                  key={bus.id}
                  position={[bus.latitude, bus.longitude]}
                >
                  <Popup>
                    <div className="min-w-48">
                      <div className="flex items-center gap-2 mb-2">
                        <BusIcon className="w-4 h-4 text-blue-600" />
                        <h3 className="font-semibold text-gray-900">
                          Bus {bus.vehicle_id}
                        </h3>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Route:</span>
                          <Badge className="bg-blue-600 text-white">
                            {bus.route_number}
                          </Badge>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-gray-600">Speed:</span>
                          <span className="font-medium">{bus.speed} km/h</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-gray-600">Passengers:</span>
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span className="font-medium">{bus.passenger_count}</span>
                          </div>
                        </div>
                        
                        {bus.delay_minutes !== 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span className={`font-medium text-xs ${
                              bus.delay_minutes > 0 ? 'text-amber-600' : 'text-green-600'
                            }`}>
                              {bus.delay_minutes > 0 
                                ? `${bus.delay_minutes} min late` 
                                : `${Math.abs(bus.delay_minutes)} min early`
                              }
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Route Lines Following Roads */}
              {activeRoutes.map((route) => {
                const routeStops = route.stops
                  .map(stopId => stops.find(s => s.stop_id === stopId))
                  .filter(Boolean);
                
                if (routeStops.length < 2) return null;
                const roadPositions = createRoadRoute(routeStops);
                
                return (
                  <Polyline
                    key={route.id}
                    positions={roadPositions}
                    color={route.color}
                    weight={4}
                    opacity={0.8}
                    smoothFactor={1}
                  />
                );
              })}
            </MapContainer>
          </div>

          {/* Floating Stats */}
          <div className="absolute top-2 left-2 z-10">
            <div className="flex gap-2">
              <Card className="glass-effect windows-shadow border-0">
                <CardContent className="p-3">
                  <div className="flex items-center gap-5">
                    <div className="w-9 h-9 bg-blue-100 rounded-md flex items-center justify-center">
                      <BusIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-bold text-xl text-gray-900">
                        {activeBuses.length}
                      </div>
                      <div className="text-xs text-gray-600">Active Buses</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-effect windows-shadow border-0">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-green-100 rounded-md flex items-center justify-center">
                      <Zap className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-bold text-xl text-gray-900">
                        {activeRoutes.length}
                      </div>
                      <div className="text-xs text-gray-600">Routes</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Service Alerts Banner */}
          {alerts.length > 0 && (
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <Card className="glass-effect windows-shadow border-0 border-l-4 border-l-amber-500">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 text-sm">
                        Service Alert
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {alerts[0].description}
                      </p>
                      {alerts.length > 1 && (
                        <p className="text-xs text-gray-500 mt-2">
                          +{alerts.length - 1} more alerts
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="w-80 bg-gray-50 border-l border-gray-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900 text-lg mb-1">
              Quick Info
            </h2>
            <p className="text-sm text-gray-600">
              Live updates and nearby stops
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <QuickActions userLocation={userLocation} />
            <LiveArrivals selectedStop={selectedStop} stops={stops} />
            <RouteStatus routes={activeRoutes} buses={activeBuses} />
            <NearbyStops 
              userLocation={userLocation} 
              stops={stops}
              onStopSelect={setSelectedStop}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
