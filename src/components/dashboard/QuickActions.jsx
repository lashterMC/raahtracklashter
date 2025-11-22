import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Route, Clock, AlertTriangle, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";

export default function QuickActions({ userLocation }) {
  return (
    <Card className="border border-gray-200/80 bg-white/70">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-gray-800">
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Link to={createPageUrl("RoutePlanner")} className="block">
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 h-10 bg-white hover:bg-gray-100 transition-all duration-200"
          >
            <Route className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-800">Plan Journey</span>
          </Button>
        </Link>
        
        <Link to={createPageUrl("Timetables")} className="block">
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 h-10 bg-white hover:bg-gray-100 transition-all duration-200"
          >
            <Clock className="w-4 h-4 text-green-600" />
            <span className="text-sm font-semibold text-gray-800">View Schedules</span>
          </Button>
        </Link>
        
        <Link to={createPageUrl("Alerts")} className="block">
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 h-10 bg-white hover:bg-gray-100 transition-all duration-200"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-semibold text-gray-800">Service Alerts</span>
          </Button>
        </Link>
        
        {userLocation && (
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 h-10 bg-white hover:bg-gray-100 transition-all duration-200"
          >
            <MapPin className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-semibold text-gray-800">Nearby Stops</span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}