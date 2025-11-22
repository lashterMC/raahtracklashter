import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Bus, Zap } from "lucide-react";

export default function LiveArrivals({ selectedStop, stops }) {
  // Mock arrival data - in real app this would come from real-time API
  const mockArrivals = selectedStop ? [
    { route: "15", destination: "Sealdah Station", minutes: 3, status: "on_time" },
    { route: "A", destination: "Salt Lake Stadium", minutes: 7, status: "delayed" },
    { route: "15", destination: "Victoria Memorial", minutes: 12, status: "on_time" },
    { route: "B", destination: "Airport", minutes: 18, status: "on_time" }
  ] : [];

  const getStatusColor = (status) => {
    switch (status) {
      case "on_time": return "bg-green-100 text-green-800";
      case "delayed": return "bg-amber-100 text-amber-800";
      case "early": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="border border-gray-200/80 bg-white/70">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600" />
          Live Arrivals
        </CardTitle>
      </CardHeader>
      <CardContent>
        {selectedStop ? (
          <div className="space-y-2">
            <div className="text-xs text-gray-600 mb-2 font-semibold">
              {selectedStop.stop_name}
            </div>
            
            {mockArrivals.map((arrival, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50/80 rounded-md border border-gray-200/60">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                    <Bus className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {arrival.route}
                      </Badge>
                      <span className="text-sm font-semibold text-gray-900">
                        {arrival.destination}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {arrival.status === "on_time" ? "On time" : 
                       arrival.status === "delayed" ? "Delayed" : "Early"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {arrival.minutes}
                  </div>
                  <div className="text-xs text-gray-500">min</div>
                </div>
              </div>
            ))}
            
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-4">
              <Zap className="w-3 h-3" />
              <span>Updates every 30 seconds</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <Bus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">
              Select a stop on the map to see live arrivals
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}