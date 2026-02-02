import { useMap } from "react-leaflet";
import { useEffect } from "react";

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, 12);
    }
  }, [center, map]);

  return null;
}

export default MapUpdater;
