"use client";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useStore } from "@/lib/store";

export default function MapView() {
  const loc = useStore(s => s.liveLocation);

  const center = loc ? [loc.lat, loc.lng] as [number, number] : [25.2048, 55.2708]; // Default: Dubai

  return (
    <MapContainer center={center} zoom={loc ? 16 : 11} style={{ height: 360, width: "100%" }} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {loc && (
        <CircleMarker center={center} radius={8}>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
