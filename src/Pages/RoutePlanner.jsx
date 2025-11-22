import React, { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { ArrowRight, MapPin, Clock, Navigation, ArrowUpDown, Route as RouteIcon } from "lucide-react";

export default function RoutePlanner() {
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [routes, setRoutes] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!fromLocation || !toLocation) return;
    
    setIsSearching(true);
    
    // Simulate route search
    setTimeout(() => {
      setRoutes([
        {
          id: 1,
          duration: "23 min",
          steps: [
            { type: "walk", description: "Walk to Park Street Metro", duration: "3 min" },
            { type: "bus", route: "15", description: "Take Bus 15 towards Sealdah", duration: "12 min", stops: 8 },
            { type: "transfer", description: "Transfer at Esplanade", duration: "2 min" },
            { type: "bus", route: "A", description: "Take Bus A towards Salt Lake", duration: "4 min", stops: 3 },
            { type: "walk", description: "Walk to destination", duration: "2 min" }
          ],
          cost: "₹15",
          emissions: "2.1 kg CO₂ saved"
        },
        {
          id: 2,
          duration: "31 min", 
          steps: [
            { type: "walk", description: "Walk to New Market", duration: "5 min" },
            { type: "bus", route: "B", description: "Take Bus B towards Airport", duration: "18 min", stops: 12 },
            { type: "transfer", description: "Transfer at Sealdah Station", duration: "3 min" },
            { type: "bus", route: "C", description: "Take Bus C towards Salt Lake", duration: "3 min", stops: 2 },
            { type: "walk", description: "Walk to destination", duration: "2 min" }
          ],
          cost: "₹15",
          emissions: "3.2 kg CO₂ saved"
        }
      ]);
      setIsSearching(false);
    }, 1500);
  };

  const swapLocations = () => {
    const temp = fromLocation;
    setFromLocation(toLocation);
    setToLocation(temp);
  };

  const getStepIcon = (type) => {
    switch (type) {
      case "walk": return "🚶";
      case "bus": return "🚌";
      case "transfer": return "🔄";
      default: return "📍";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            Route Planner
          </h1>
          <p className="text-gray-600">
            Find the best public transport routes for your journey
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8 windows-shadow border border-gray-200/80 bg-white/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <RouteIcon className="w-5 h-5 text-blue-600" />
              Plan Your Journey
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full">
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-green-600" />
                  <Input
                    placeholder="From (address, stop name, or landmark)"
                    value={fromLocation}
                    onChange={(e) => setFromLocation(e.target.value)}
                    className="pl-10 h-12 text-base"
                  />
                </div>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={swapLocations}
                className="bg-white hover:bg-gray-50 border-gray-200"
              >
                <ArrowUpDown className="w-4 h-4" />
              </Button>

              <div className="flex-1 w-full">
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-red-600" />
                  <Input
                    placeholder="To (address, stop name, or landmark)"
                    value={toLocation}
                    onChange={(e) => setToLocation(e.target.value)}
                    className="pl-10 h-12 text-base"
                  />
                </div>
              </div>

              <Button
                onClick={handleSearch}
                disabled={!fromLocation || !toLocation || isSearching}
                className="h-12 px-8 bg-blue-600 hover:bg-blue-700"
              >
                {isSearching ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4 mr-2" />
                    Find Routes
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" className="h-8">
                <Clock className="w-3 h-3 mr-1" />
                Leave now
              </Button>
              <Button variant="outline" size="sm" className="h-8">
                Fastest route
              </Button>
              <Button variant="outline" size="sm" className="h-8">
                Fewest transfers
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Route Results */}
        {routes.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Recommended Routes
            </h2>
            
            {routes.map((route, index) => (
              <Card key={route.id} className="windows-shadow border border-gray-200/80 bg-white/70">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Route Summary */}
                    <div className="lg:w-1/3">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          index === 0 ? 'bg-green-600' : 'bg-blue-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-bold text-lg text-gray-900">
                            {route.duration}
                          </div>
                          <div className="text-sm text-gray-600">
                            {route.steps.filter(s => s.type === 'transfer').length} transfers
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Cost:</span>
                          <span className="font-semibold text-gray-900">{route.cost}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Environmental:</span>
                          <span className="font-semibold text-green-600">{route.emissions}</span>
                        </div>
                      </div>
                    </div>

                    {/* Route Steps */}
                    <div className="flex-1">
                      <div className="space-y-3">
                        {route.steps.map((step, stepIndex) => (
                          <div key={stepIndex} className="flex items-center gap-3">
                            <div className="text-2xl flex-shrink-0">
                              {getStepIcon(step.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {step.route && (
                                  <Badge className="bg-blue-600 text-white text-xs">
                                    {step.route}
                                  </Badge>
                                )}
                                <span className="text-sm font-medium text-gray-900">
                                  {step.description}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span>{step.duration}</span>
                                {step.stops && <span>{step.stops} stops</span>}
                              </div>
                            </div>
                            {stepIndex < route.steps.length - 1 && (
                              <ArrowRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {routes.length === 0 && fromLocation && toLocation && !isSearching && (
          <Card className="text-center py-12">
            <CardContent>
              <RouteIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Routes Found
              </h3>
              <p className="text-gray-600">
                Try adjusting your search locations or check for service alerts
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
