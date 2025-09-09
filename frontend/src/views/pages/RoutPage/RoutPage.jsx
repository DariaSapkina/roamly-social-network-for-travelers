import { useEffect } from "react";
import { useState, useRef } from "react";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerImage from "../../../assets/img/marker.webp";
import useGeoLocation from "utils/useGeoLocation";
import RoutingComponent from "components/RoutingComponent/RoutingComponent";
import { useParams } from "react-router-dom";
import "./RoutPage.scss";

const markerIcon = new L.Icon({
  iconUrl: markerImage,
  iconSize: [45, 45],
  popupAnchor: [0, -20],
});

function RoutPage() {
  const [position, setPosition] = useState({ lat: 28.7041, lng: 77.1025 });
  const { lat, lng } = useParams();
  const [routes, setRoutes] = useState({ start: [], end: [] });
  const [routeInfo, setRouteInfo] = useState({
    distance: null,
    time: null,
    startPoint: null,
    endPoint: null,
  });
  const mapRef = useRef();
  const ZOOM = 11;
  const myLocation = useGeoLocation();
  useEffect(() => {
    const showMyLocation = () => {
      if (myLocation.loaded) {
        mapRef.current.flyTo(
          [myLocation.coordinates.lat, myLocation.coordinates.lng],
          ZOOM
        );
        setPosition({
          lat: myLocation.coordinates.lat,
          lng: myLocation.coordinates.lng,
        });
        setRoutes({
          start: [myLocation.coordinates.lat, myLocation.coordinates.lng],
          end: [lat, lng],
        });
      }
    };
    showMyLocation();
  }, [myLocation, lat, lng]);
  return (
    <div className="routPage">
      <MapContainer
        center={position}
        zoom={ZOOM}
        ref={mapRef}
        style={{ height: "100vh", width: "100%" }}
      >
        <TileLayer
          attribution='<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap contributors</a>'
          url="https://api.maptiler.com/maps/basic-v2/256/{z}/{x}/{y}.png?key=tnJjWx0rdsXDXVYRkvPC"
        />
        {myLocation.loaded && (
          <Marker
            position={[myLocation.coordinates.lat, myLocation.coordinates.lng]}
            icon={markerIcon}
          />
        )}
        {routes.start.length !== 0 && routes.end.length !== 0 && (
          <RoutingComponent
            map={mapRef.current}
            start={routes.start}
            end={routes.end}
            setRouteInfo={setRouteInfo}
          />
        )}
      </MapContainer>
      <div className="routPage__info">
        <p>Дистанция: {routeInfo.distance} км</p>
        {routeInfo.time > 60 ? (
          <p>
            Время: {Math.floor(routeInfo.time / 60)} ч{" "}
            {Math.round(routeInfo.time % 60)} мин
          </p>
        ) : (
          <p>Время: {routeInfo.time} мин</p>
        )}
      </div>
    </div>
  );
}

export default RoutPage;
