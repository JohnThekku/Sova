"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useStore } from "@/lib/store";

// simple dot icon for current live location (blue)
const blueDot = new L.DivIcon({
  className: "live-dot",
  html: `<div style="width:12px;height:12px;border-radius:9999px;background:#3b82f6;border:2px solid white;box-shadow:0 0 0 2px #3b82f6;"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

// red pin for pinned locations
const redPin = new L.DivIcon({
  className: "pin-dot",
  html: `<div style="width:14px;height:14px;border-radius:9999px;background:#ef4444;border:2px solid white;box-shadow:0 0 0 2px #ef4444;"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function RecenterOnLive() {
  const map = useMap();
  const loc = useStore((s) => s.liveLocation);

  useEffect(() => {
    if (loc) {
      map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [loc, map]);

  return null;
}

export default function MapView() {
  const loc = useStore((s) => s.liveLocation);
  const pins = useStore((s) => s.pinnedLocations);

  // fallback center (Dubai)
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
        // Avoid HTML entities in TSX; pass a normal string instead
        attribution={"© OpenStreetMap contributors"}
      />

      {/* Live location */}
      {loc && (
        <>
          <Marker position={[loc.lat, loc.lng]} icon={blueDot} />
          {typeof loc.accuracy === "number" && (
            <Circle
              center={[loc.lat, loc.lng]}
              radius={loc.accuracy}
              pathOptions={{ color: "#3b82f6", opacity: 0.3 }}
            />
          )}
        </>
      )}

      {/* Pinned locations */}
      {pins.map((p, i) => (
        <Marker key={i} position={[p.lat, p.lng]} icon={redPin} />
      ))}

      <RecenterOnLive />
    </MapContainer>
  );
}
