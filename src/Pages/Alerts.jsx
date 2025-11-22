import React, { useState, useEffect } from "react";
import { ServiceAlert } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  Clock, 
  Route, 
  MapPin, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Info
} from "lucide-react";
import { format } from "date-fns";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    setIsLoading(true);
    try {
      const alertData = await ServiceAlert.list("-created_date");
      setAlerts(alertData);
    } catch (err) {
      console.error("Error loading alerts:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === "all") return true;
    if (filter === "active") return alert.is_active;
    return alert.severity === filter;
  });

  const getSeverityConfig = (severity) => {
    switch (severity) {
      case "critical":
        return {
          icon: XCircle,
          color: "text-red-600",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          badgeClass: "bg-red-100 text-red-800",
        };
      case "high":
        return {
          icon: AlertTriangle,
          color: "text-amber-600",
          bgColor: "bg-amber-50",
          borderColor: "border-amber-200",
          badgeClass: "bg-amber-100 text-amber-800",
        };
      case "medium":
        return {
          icon: AlertCircle,
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          borderColor: "border-blue-200",
          badgeClass: "bg-blue-100 text-blue-800",
        };
      case "low":
        return {
          icon: Info,
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
          badgeClass: "bg-gray-100 text-gray-800",
        };
      default:
        return {
          icon: Info,
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
          badgeClass: "bg-gray-100 text-gray-800",
        };
    }
  };

  const getAlertTypeIcon = (type) => {
    switch (type) {
      case "delay": return Clock;
      case "detour": return Route;
      case "service_change": return Route;
      case "emergency": return AlertTriangle;
      case "maintenance": return Info;
      case "weather": return AlertCircle;
      default: return Info;
    }
  };

  // ✅ FIX: safe formatter for missing/invalid dates
  const safeFormat = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return isNaN(d) ? "N/A" : format(d, "MMM d, HH:mm");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Service Alerts
          </h1>
          <p className="text-gray-600">
            Current service disruptions and important updates
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            className="h-9"
          >
            All Alerts
          </Button>
          <Button
            variant={filter === "active" ? "default" : "outline"}
            onClick={() => setFilter("active")}
            className="h-9"
          >
            Active Only
          </Button>
          <Button
            variant={filter === "critical" ? "default" : "outline"}
            onClick={() => setFilter("critical")}
            className="h-9"
          >
            Critical
          </Button>
          <Button
            variant={filter === "high" ? "default" : "outline"}
            onClick={() => setFilter("high")}
            className="h-9"
          >
            High Priority
          </Button>
        </div>

        {/* System Status */}
        <Card className="mb-6 route-shadow border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">System Status</h3>
                <p className="text-sm text-gray-600">
                  Transit system operational • Last updated: {format(new Date(), "HH:mm")}
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        {/* Alerts List */}
        <div className="space-y-4">
          {filteredAlerts.map((alert) => {
            const severityConfig = getSeverityConfig(alert.severity);
            const TypeIcon = getAlertTypeIcon(alert.alert_type);
            const SeverityIcon = severityConfig.icon;

            return (
              <Card
                key={alert.id}
                className={`route-shadow border-0 border-l-4 ${severityConfig.borderColor} ${severityConfig.bgColor}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${severityConfig.bgColor}`}>
                      <SeverityIcon className={`w-5 h-5 ${severityConfig.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={severityConfig.badgeClass}>
                          {alert.severity ? alert.severity.toUpperCase() : "UNKNOWN"}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <TypeIcon className="w-3 h-3 mr-1" />
                          {alert.alert_type ? alert.alert_type.replace(/_/g, " ") : "general"}
                        </Badge>
                        {!alert.is_active && (
                          <Badge variant="outline" className="bg-gray-100 text-gray-600">
                            Resolved
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg text-gray-900 mb-1">
                        {alert.title || "Untitled Alert"}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className="text-gray-700 mb-4 leading-relaxed">
                    {alert.description || "No description available."}
                  </p>

                  {/* Affected Routes/Stops */}
                  {(alert.affected_routes?.length > 0 || alert.affected_stops?.length > 0) && (
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      {alert.affected_routes?.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Route className="w-4 h-4 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">
                              Affected Routes
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {alert.affected_routes.map((route) => (
                              <Badge key={route} variant="outline" className="text-xs">
                                {route}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {alert.affected_stops?.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin className="w-4 h-4 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">
                              Affected Stops
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {alert.affected_stops.slice(0, 3).map((stop) => (
                              <Badge key={stop} variant="outline" className="text-xs">
                                Stop {stop}
                              </Badge>
                            ))}
                            {alert.affected_stops.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{alert.affected_stops.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Time Information */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        Started: {safeFormat(alert.start_time || alert.created_date)}
                      </span>
                    </div>
                    {alert.end_time && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Ends: {safeFormat(alert.end_time)}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredAlerts.length === 0 && !isLoading && (
          <Card className="text-center py-12">
            <CardContent>
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Service Alerts
              </h3>
              <p className="text-gray-600">
                All services are running normally. Check back later for updates.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
