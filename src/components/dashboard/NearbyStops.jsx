// import React, { useMemo } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { MapPin, Clock, Navigation } from "lucide-react";

// export default function NearbyStops({ userLocation, stops, onStopSelect }) {
//   const calculateDistance = (lat1, lon1, lat2, lon2) => {
//     const R = 6371; // Earth's radius in km
//     const dLat = (lat2 - lat1) * Math.PI / 180;
//     const dLon = (lon2 - lon1) * Math.PI / 180;
//     const a = 
//       Math.sin(dLat/2) * Math.sin(dLat/2) +
//       Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon/2) * Math.sin(dLon/2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
//     return R * c;
//   };

//   const nearbyStops = useMemo(() => {
//     if (!userLocation || !stops.length) return [];
    
//     // Calculate distance and sort by proximity
//     const stopsWithDistance = stops.map(stop => {
//       const distance = calculateDistance(
//         userLocation[0], userLocation[1],
//         stop.latitude, stop.longitude
//       );
//       return { ...stop, distance };
//     });
    
//     return stopsWithDistance
//       .sort((a, b) => a.distance - b.distance)
//       .slice(0, 5);
//   }, [userLocation, stops]);

//   const formatDistance = (distance) => {
//     return distance < 1 
//       ? `${Math.round(distance * 1000)}m`
//       : `${distance.toFixed(1)}km`;
//   };

//   return (
//     <Card className="border border-gray-200/80 bg-white/70">
//       <CardHeader className="pb-3">
//         <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
//           <MapPin className="w-4 h-4 text-blue-600" />
//           Nearby Stops
//         </CardTitle>
//       </CardHeader>
//       <CardContent>
//         {userLocation ? (
//           <div className="space-y-3">
//             {nearbyStops.map((stop) => (
//               <div key={stop.id} className="p-3 bg-gray-50/80 rounded-md border border-gray-200/60">
//                 <div className="flex items-start justify-between mb-2">
//                   <div className="flex-1 min-w-0">
//                     <h4 className="font-medium text-gray-900 text-sm truncate">
//                       {stop.stop_name}
//                     </h4>
//                     <p className="text-xs text-gray-600 mt-0.5 truncate">
//                       {stop.address}
//                     </p>
//                   </div>
//                   <div className="text-right ml-2">
//                     <div className="text-xs font-semibold text-gray-900">
//                       {formatDistance(stop.distance)}
//                     </div>
//                     <div className="text-xs text-gray-500">
//                       {Math.round(stop.distance * 1000 / 80)}min walk
//                     </div>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center justify-between">
//                   <div className="flex flex-wrap gap-1">
//                     {stop.routes.slice(0, 3).map((route) => (
//                       <Badge key={route} variant="secondary" className="text-xs">
//                         {route}
//                       </Badge>
//                     ))}
//                     {stop.routes.length > 3 && (
//                       <Badge variant="secondary" className="text-xs">
//                         +{stop.routes.length - 3}
//                       </Badge>
//                     )}
//                   </div>
                  
//                   <Button
//                     size="sm"
//                     variant="outline"
//                     onClick={() => onStopSelect(stop)}
//                     className="h-7 px-2 text-xs"
//                   >
//                     <Clock className="w-3 h-3 mr-1" />
//                     Times
//                   </Button>
//                 </div>
//               </div>
//             ))}
            
//             {nearbyStops.length === 0 && (
//               <div className="text-center py-4">
//                 <p className="text-sm text-gray-500">No stops found nearby</p>
//               </div>
//             )}
//           </div>
//         ) : (
//           <div className="text-center py-6">
//             <Navigation className="w-8 h-8 text-gray-400 mx-auto mb-2" />
//             <p className="text-sm text-gray-500 mb-3">
//               Enable location to find nearby stops
//             </p>
//             <Button 
//               size="sm" 
//               variant="outline"
//               onClick={() => {
//                 if (navigator.geolocation) {
//                   navigator.geolocation.getCurrentPosition(() => {
//                     window.location.reload();
//                   });
//                 }
//               }}
//             >
//               <MapPin className="w-3 h-3 mr-1" />
//               Enable Location
//             </Button>
//           </div>
//         )}
//       </CardContent>
//     </Card>
//   );
// }

// src/components/dashboard/NearbyStops.jsx
import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { MapPin } from "lucide-react";

// Small helper to calculate distance in meters (Haversine formula)
function getDistance(coord1, coord2) {
  if (!coord1 || !coord2) return Infinity;
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;

  const R = 6371e3; // meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance in meters
}

export default function NearbyStops({ userLocation, stops = [], onStopSelect }) {
  // Compute nearest stops safely
  const nearestStops = useMemo(() => {
    if (!stops || stops.length === 0 || !userLocation) return [];

    return stops
      .map((stop) => {
        const distance = getDistance(userLocation, [
          stop.latitude,
          stop.longitude,
        ]);
        return { ...stop, distance };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5); // top 5 nearest
  }, [stops, userLocation]);

  return (
    <Card className="border border-gray-200/80 bg-white/70">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Nearby Stops</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!userLocation && (
          <p className="text-sm text-gray-500">Enable location to see nearby stops.</p>
        )}

        {userLocation && nearestStops.length === 0 && (
          <p className="text-sm text-gray-500">No nearby stops found.</p>
        )}

        {nearestStops.map((stop) => (
          <button
            key={stop.stop_id}
            onClick={() => onStopSelect?.(stop)}
            className="w-full flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 text-left"
          >
            <MapPin className="w-4 h-4 text-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{stop.stop_name}</p>
              <p className="text-xs text-gray-500">
                {(stop.distance / 1000).toFixed(2)} km away
              </p>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
