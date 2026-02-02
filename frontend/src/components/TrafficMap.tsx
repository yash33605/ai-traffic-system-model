import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useEffect, useRef } from "react";
import { Map } from "leaflet";
import { MapContainerProps } from "react-leaflet";
import "../utils/fixLeafletIcon";

export default function TrafficMap({ zones, mapCenter }: { zones: any[], mapCenter: [number, number] }) {
  const mapRef = useRef<Map | null>(null);

  // 🔥 THIS EFFECT IS THE KEY
  useEffect(() => {
    console.log("MAP CENTER:", mapCenter);
    console.log("MAP REF:", mapRef.current);
    
    if (
      mapRef.current &&
      Array.isArray(mapCenter) &&
      mapCenter.length === 2 &&
      !isNaN(mapCenter[0]) &&
      !isNaN(mapCenter[1])
    ) {
      mapRef.current.flyTo(mapCenter, 12, {
        animate: true,
        duration: 1.5,
      });
    }
  }, [mapCenter]);

  return (
    <MapContainer
      center={[28.4595, 77.0266]}
      zoom={12}
      style={{ height: "400px", width: "100%" }}
      whenReady={() => {
        const mapInstance = mapRef.current;
        if (mapInstance) {
          // Map is ready, ref is already set by react-leaflet
        }
      }}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {zones.map((zone, idx) => (
        <Marker key={idx} position={[zone.lat, zone.lng]}>
          <Popup>
            <strong>{zone.location}</strong><br />
            Risk Score: {zone.riskScore}<br />
            {zone.aiInsight}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
