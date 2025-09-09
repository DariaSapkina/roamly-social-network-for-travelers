import { useState } from "react";
import axios from "axios";
import "./LocationSearch.scss";

const YANDEX_API_KEY = "dde9dc60-754d-433d-aedc-b496190e3242";

function LocationInput({ onSelect, placeHolder }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const handleInput = async (e) => {
    const value = e.target.value;
    setQuery(value);
    if (value.length < 3) return;
    try {
      const res = await axios.get("https://geocode-maps.yandex.ru/1.x/", {
        params: {
          apikey: YANDEX_API_KEY,
          geocode: value,
          format: "json",
          results: 5,
        },
      });
      const found = res.data.response.GeoObjectCollection.featureMember.map(
        (item) => {
          const geo = item.GeoObject;
          const [lon, lat] = geo.Point.pos.split(" ");
          return {
            label: geo.metaDataProperty.GeocoderMetaData.text,
            name: geo.name,
            lat,
            lon,
          };
        }
      );
      setResults(found);
    } catch (err) {
      console.error("Ошибка при получении локаций:", err);
    }
  };
  const handleSelect = (location) => {
    setQuery(location.label);
    setResults([]);
    onSelect(location);
  };
  return (
    <div className="locationInput">
      <input
        type="text"
        placeholder={placeHolder}
        value={query}
        onChange={handleInput}
        autoComplete="off"
      />
      {results.length > 0 && (
        <ul>
          {results.map((location, idx) => (
            <li key={idx} onClick={() => handleSelect(location)}>
              {location.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationInput;
