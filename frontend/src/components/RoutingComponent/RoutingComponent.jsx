import { useEffect } from "react";
import L from "leaflet";
import markerImage from "../../assets/img/marker.webp";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

const customMarkerIcon = new L.Icon({
  iconUrl: markerImage,
  iconSize: [45, 45],
  popupAnchor: [0, -20],
});

function RoutingComponent({ map, start, end, setRouteInfo }) {
  useEffect(() => {
    if (!map || !start.length || !end.length) return;
    const routingControl = L.Routing.control({
      waypoints: [L.latLng(start[0], start[1]), L.latLng(end[0], end[1])],
      routeWhileDragging: true,
      createMarker: function (i, waypoint, n) {
        return L.marker(waypoint.latLng, { icon: customMarkerIcon });
      },
    }).addTo(map);
    routingControl.on("routesfound", (e) => {
      const route = e.routes[0];
      const distance = route.summary.totalDistance;
      const time = route.summary.totalTime;
      setRouteInfo({
        distance: (distance / 1000).toFixed(2),
        time: (time / 60).toFixed(2),
        startPoint: null,
        endPoint: null,
      });
    });
    return () => {
      if (map && routingControl) {
        try {
          map.removeControl(routingControl);
        } catch (error) {
          console.error("Error removing control:", error);
        }
      }
    };
  }, [map, start, end]);
  return null;
}

export default RoutingComponent;
