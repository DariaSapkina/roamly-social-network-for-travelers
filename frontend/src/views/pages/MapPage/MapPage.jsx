import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import L from "leaflet";
import { useParams } from "react-router-dom";
import useAuth from "utils/useAuth";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import axiosInstance from "../../../utils/axios";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapPage() {
  const [posts, setPosts] = useState([]);
  const [mapCenter, setMapCenter] = useState([55.75, 37.61]);
  const { username } = useParams();
  const { config } = useAuth();
  useEffect(() => {
    if (!config) return;
    const getPosts = async () => {
      try {
        const response = await axiosInstance.get(
          `http://127.0.0.1:8000/api/post/posts/${username}/`,
          config
        );
        setPosts(response.data);
        const firstPostWithLocation = response.data.find(
          (post) => post.location_name
        );
        if (firstPostWithLocation) {
          setMapCenter([
            firstPostWithLocation.location_lat,
            firstPostWithLocation.location_lon,
          ]);
        }
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    getPosts();
  }, [config, username]);
  return (
    <div>
      <MapContainer
        center={mapCenter}
        zoom={3}
        style={{ height: "100vh", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />
        {posts.map((post) => {
          if (
            !post.location_name ||
            !post.location_lat ||
            !post.location_lon ||
            !post.file_path
          )
            return null;
          const customIcon = new L.DivIcon({
            className: "custom-marker",
            html: `<div style=" border: 2px solid white; border-radius: 8px; overflow: hidden; width: 50px; height: 50px; box-shadow: 0 0 5px rgba(0,0,0,0.5);">
										<img src="${post.file_path}" style="width: 100%; height: 100%; object-fit: cover;" />
									</div>`,
          });
          return (
            <Marker
              key={post.pk}
              icon={customIcon}
              position={[post.location_lat, post.location_lon]}
            >
              <Popup>
                <strong>{post.location_name}</strong>
                <br />
                {post.post_text}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MapPage;
