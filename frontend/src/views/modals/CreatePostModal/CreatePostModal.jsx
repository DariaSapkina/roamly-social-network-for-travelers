import { useState } from "react";
import { useDispatch } from "react-redux";
import Button from "components/Button/Button";
import LocationInput from "components/LocationSearch/LocationInput";
import { closeModal } from "../../../store/slices/modalActiveSlice";
import useAuth from "utils/useAuth";
import "./CreatePostModal.scss";
import axiosInstance from "../../../utils/axios";

function CreatePostModal() {
  const dispatch = useDispatch();
  const { config } = useAuth();
  const [data, setData] = useState({ file_path: null, post_text: "" });
  const [preview, setPreview] = useState(null);
  const handleChange = (e) => {
    if (e.target.name === "file_path")
      setPreview(URL.createObjectURL(e.target.files[0]));
    setData({ ...data, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    if (!config) return;
    try {
      const token = localStorage.getItem("accessToken");
      if (token) {
        const formData = new FormData();
        var imagefile = document.querySelector("#image").files[0];
        formData.append("file_path", imagefile);
        formData.append("post_text", data.post_text);
        if (data.location_name) {
          formData.append("location_name", data.location_name);
          formData.append("location_lat", data.location_lat);
          formData.append("location_lon", data.location_lon);
        }
        formData.forEach((value, key) => {
          console.log(`${key}:`, value);
        });
        const config = {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        };
        await axiosInstance.post(
          "http://127.0.0.1:8000/api/post/create/",
          formData,
          config
        );
        dispatch(closeModal({ name: "createPostModal" }));
        setPreview(null);
        setData({ file_path: null, post_text: "" });
        window.location.reload();
      }
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  const handleLocationSelect = (location) => {
    setData((prevData) => ({
      ...prevData,
      location_name: location.name,
      location_lat: location.lat,
      location_lon: location.lon,
    }));
  };
  return (
    <div className="createPostModal">
      <div className="createPostModal__header">
        {" "}
        <p>Создание поста</p>
      </div>
      <div className="createPostModal__inputs">
        <div className="createPostModal__image">
          <input
            type="file"
            accept="image/*"
            id="image"
            name="file_path"
            value={data.file_path}
            onChange={handleChange}
          />
          <label htmlFor="image">Добавить фотографию</label>
          {preview && (
            <img src={preview} alt="" style={{ objectFit: "contain" }} />
          )}
        </div>
        <textarea
          name="post_text"
          value={data.post_text}
          onChange={handleChange}
          placeholder="Описание"
        />
        <LocationInput
          onSelect={handleLocationSelect}
          placeHolder="Введите адрес"
        />
      </div>
      <div className="createPostModal__button">
        <Button text="Опубликовать пост" option="blue" onClick={handleSubmit} />
      </div>
    </div>
  );
}

export default CreatePostModal;
