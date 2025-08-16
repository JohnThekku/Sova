"use client";

import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useStore } from "@/lib/store";
import { useEffect } from "react";

// live blue dot
const blueDot = new L.Icon({
  iconUrl:
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">
         <circle cx="12" cy="12" r="7" fill="#3b82f6"/>
       </svg>`
    ),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

// saved red pin
const redPin = new L.Icon({
  iconUrl:
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="32">
         <path d="M12 0C6 0 1.5 4.5 1.5 10.5c0 7.2 9.3 19.5 10.2 20.7a1 1 0 0 0 1.6 0C13.2 30 22.5 17.7 22.5 10.5 22.5 4.5 18 0 12 0z" fill="#ef4444"/>
         <circle cx="12" cy="10" r="4.5" fill="#fff"/>
       </svg>`
    ),
  iconSize: [24, 32],
  iconAnchor: [12, 31],
});

function RecenterOnLive() {
  const loc = useStore(s => s.liveLocation);
  const map = useMap();
  useEffect(() => {
    if (loc) {
      map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [loc, map]);
  return null;
}

function RecenterOnTarget() {
  const target = useStore(s => s.mapTarget);
  const setMapTarget = useStore(s => s.setMapTarget);
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16));
      // clear after we used it
      setTimeout(() => setMapTarget(null), 200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return null;
}

export default function MapView() {
  const loc = useStore(s => s.liveLocation);
  const pins = useStore(s => s.pinnedLocations);

  const center: [number, number] = loc ? [loc.lat, loc.lng] : [25.2048, 55.2708];

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: 420, width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OSM"
      />

      <RecenterOnLive />
      <RecenterOnTarget />

      {loc && (
        <>
          <Marker position={[loc.lat, loc.lng]} icon={blueDot} />
          {typeof loc.accuracy === "number" && loc.accuracy > 0 && (
            <Circle
              center={[loc.lat, loc.lng]}
              radius={loc.accuracy}
              pathOptions={{ color: "#3b82f6", opacity: 0.3 }}
            />
          )}
        </>
      )}

      {pins.map(p => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={redPin} />
      ))}
    </MapContainer>
  );
}
