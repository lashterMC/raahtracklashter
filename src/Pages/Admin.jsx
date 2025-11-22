import React, { useState } from "react";
import { InvokeLLM } from "@/integrations/Core";
import { BusRoute, BusStop, Bus, ServiceAlert } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Zap, RefreshCw, Check, AlertTriangle } from "lucide-react";
import { v4 as uuidv4 } from 'uuid'; // A library to generate unique IDs if needed, but we can create them manually.

const colors = ["#1e40af", "#10b981", "#f59e0b", "#8b5cf6", "#db2777", "#be123c", "#059669"];

function generateId(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '');
}

export default function Admin() {
  const [status, setStatus] = useState("idle");
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState(null);

  const addLog = (message, type = "info") => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const handleSyncData = async () => {
    setStatus("loading");
    setLogs([]);
    setError(null);

    try {
      addLog("Starting data sync process...");
      
      // 1. Clear existing data
      addLog("Clearing old transit data from database...");
      await Promise.all([Bus, BusRoute, BusStop, ServiceAlert].map(async (entity) => {
        const items = await entity.list();
        for (const item of items) {
          await entity.delete(item.id);
        }
      }));
      addLog("Old data cleared successfully.", "success");

      // 2. Fetch routes from the web
      addLog("Fetching real Kolkata bus routes from the web via AI...");
      const routeData = await InvokeLLM({
        prompt: "Find 7 major public bus routes in Kolkata, India. Provide the official route number, a descriptive name for the route (e.g., 'Howrah to Jadavpur'), and a list of at least 6-8 key stop names along the route. Examples of route numbers: S7, 45A, AC12, VS1.",
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            routes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  route_number: { type: "string", description: "Official route number like 'S7' or 'AC1'"},
                  route_name: { type: "string", description: "e.g., Howrah Station to Garia Station" },
                  stops: { type: "array", items: { type: "string" } },
                },
                required: ["route_number", "route_name", "stops"],
              },
            },
          },
        },
      });
      
      if (!routeData.routes || routeData.routes.length === 0) {
        throw new Error("AI failed to fetch route data from the web.");
      }
      addLog(`Found ${routeData.routes.length} routes.`, "success");

      // 3. Consolidate all unique stops and fetch their locations
      const allStopNames = [...new Set(routeData.routes.flatMap(r => r.stops))];
      addLog(`Found ${allStopNames.length} unique stops. Fetching their GPS coordinates...`);

      const stopData = await InvokeLLM({
        prompt: `For the following bus stops in Kolkata, India, provide their name, and approximate latitude and longitude: ${allStopNames.join(', ')}.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            stops: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  stop_name: { type: "string" },
                  latitude: { type: "number" },
                  longitude: { type: "number" },
                },
                required: ["stop_name", "latitude", "longitude"],
              },
            },
          },
        },
      });
      
      if (!stopData.stops || stopData.stops.length === 0) {
        throw new Error("AI failed to fetch stop location data from the web.");
      }
      addLog(`Fetched GPS data for ${stopData.stops.length} stops.`, "success");

      // 4. Create BusStop records
      addLog("Creating Bus Stop records in the database...");
      const stopNameMap = new Map();
      const busStopRecords = stopData.stops.map(stop => {
        const stopId = generateId(stop.stop_name);
        stopNameMap.set(stop.stop_name, stopId);
        const servingRoutes = routeData.routes
          .filter(r => r.stops.includes(stop.stop_name))
          .map(r => r.route_number);
        
        return {
          stop_id: stopId,
          stop_name: stop.stop_name,
          latitude: stop.latitude,
          longitude: stop.longitude,
          address: `${stop.stop_name}, Kolkata`,
          routes: servingRoutes,
          facilities: ["shelter", "seating"], // Mock facilities
          is_active: true,
        };
      });
      
      await BusStop.bulkCreate(busStopRecords);
      addLog(`${busStopRecords.length} Bus Stops created.`, "success");

      // 5. Create BusRoute records
      addLog("Creating Bus Route records in the database...");
      const busRouteRecords = routeData.routes.map((route, index) => ({
        route_number: route.route_number,
        route_name: route.route_name,
        color: colors[index % colors.length],
        direction: Math.random() > 0.5 ? "inbound" : "outbound",
        stops: route.stops.map(stopName => stopNameMap.get(stopName)).filter(Boolean),
        frequency_minutes: Math.floor(Math.random() * 10) + 10, // 10-20 min
        operating_hours: { start: "06:00", end: "22:00" },
        is_active: true,
      }));

      await BusRoute.bulkCreate(busRouteRecords);
      addLog(`${busRouteRecords.length} Bus Routes created.`, "success");

      addLog("Data sync complete!", "final");
      setStatus("success");

    } catch (e) {
      console.error("Sync failed:", e);
      setError(e.message);
      addLog(`Error: ${e.message}`, "error");
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
          <p className="text-gray-600">
            Manage application data and settings.
          </p>
        </div>

        <Card className="windows-shadow border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              Transit Data Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">
              Use this tool to fetch real-world bus transit data for Kolkata from the web using AI. This will replace all existing mock data for routes and stops.
            </p>
            <p className="text-sm text-amber-800 bg-amber-50 p-3 rounded-md border border-amber-200 mb-6 flex gap-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>
                <strong>Warning:</strong> This is a destructive operation. It will delete all current routes, stops, buses, and alerts before importing new data. The process may take a few minutes.
              </span>
            </p>
            
            <div className="flex items-center gap-4">
              <Button
                onClick={handleSyncData}
                disabled={status === "loading"}
                className="bg-blue-600 hover:bg-blue-700 windows-shadow h-11 px-6"
              >
                {status === "loading" ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Syncing Data...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Fetch & Sync Real Data
                  </>
                )}
              </Button>
              {status === "success" && <Badge className="bg-green-100 text-green-800 gap-1"><Check className="w-3 h-3"/>Complete</Badge>}
              {status === "error" && <Badge className="bg-red-100 text-red-800 gap-1"><AlertTriangle className="w-3 h-3"/>Failed</Badge>}
            </div>
          </CardContent>
        </Card>

        {logs.length > 0 && (
          <Card className="mt-6 windows-shadow border-0">
            <CardHeader>
              <CardTitle className="text-base">Sync Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-800 text-white font-mono text-xs rounded-md p-4 max-h-80 overflow-y-auto">
                {logs.map((log, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <span className="text-gray-400 flex-shrink-0">[{log.time}]</span>
                    <span className={`
                      ${log.type === 'error' ? 'text-red-400' : ''}
                      ${log.type === 'success' ? 'text-green-400' : ''}
                      ${log.type === 'final' ? 'text-cyan-400 font-bold' : ''}
                    `}>
                      {log.message}
                    </span>
                  </div>
                ))}
                {error && <div className="text-red-400 mt-2">Process failed: {error}</div>}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}