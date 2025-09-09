import Post from "components/Post/Post";
import { useEffect, useState } from "react";
import { useCallback } from "react";
import axiosInstance from "../../../utils/axios";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import Button from "components/Button/Button";
import Input from "components/Input/Input";
import LocationInput from "components/LocationSearch/LocationInput";
import { useNavigate } from "react-router-dom";
import "./SearchPage.scss";

function SearchPage() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { config } = useAuth();
  const [mode, setMode] = useState("user");
  const [input, setInput] = useState("");
  const [location, setLocation] = useState({});
  const navigate = useNavigate();
  const loadNewFeed = useCallback(async () => {
    if (!config) return;
    if (!hasMore) return;
    const response = await axiosInstance.get(
      `http://127.0.0.1:8000/api/post/search/?lat=${location.lat}&lon=${location.lon}&name=${location.name}&page=${page}`,
      config
    );
    if (response.status === 200) {
      setPosts((prev) => [...prev, ...response.data.results]);
      setPage((prev) => prev + 1);
      if (!response.data.next) setHasMore(false);
    }
  });
  useEffect(() => {
    const handleScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 1;
      if (nearBottom) {
        loadNewFeed();
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadNewFeed]);
  const changeMode = () => {
    if (mode === "user") {
      setMode("post");
      setUsers([]);
      setInput("");
    } else {
      setMode("user");
      setPosts([]);
    }
  };
  const handleChange = async (e) => {
    if (!config) return;
    setInput(e.target.value);
    try {
      const response = await axiosInstance.get(
        `http://127.0.0.1:8000/api/user/search/?q=${e.target.value}`,
        config
      );
      setUsers(response.data);
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  const handleLocationSelect = async (location) => {
    setLocation((prevData) => ({
      ...prevData,
      location_name: location.name,
      location_lat: location.lat,
      location_lon: location.lon,
    }));
    try {
      const response = await axiosInstance.get(
        `http://127.0.0.1:8000/api/post/search/?lat=${location.lat}&lon=${location.lon}&name=${location.name}&page=1`,
        config
      );
      setPosts((prev) => [...prev, ...response.data.results]);
      setPage((prev) => prev + 1);
      if (!response.data.next) setHasMore(false);
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  return (
    <div className="searchPage">
      <div className="searchPage__header">
        <p>Поиск</p>
      </div>
      <div className="searchPage__button">
        <Button
          text={mode === "user" ? "Найти публикации" : "Найти пользователя"}
          option="blue"
          onClick={changeMode}
        />
      </div>
      <div className="searchPage__input">
        {mode === "user" ? (
          <Input
            placeHolder="Поиск пользователя"
            type="text"
            name="input"
            value={input}
            onChange={handleChange}
          />
        ) : (
          <LocationInput
            onSelect={handleLocationSelect}
            placeHolder="Введите адрес"
          />
        )}
      </div>
      <ul>
        {mode === "post"
          ? posts &&
            posts.map((post) => (
              <li key={post.pk}>
                <Post
                  currentPost={post}
                  author={{
                    username: post.username,
                    userAvatar: post.profile_picture || EmptyUser,
                  }}
                  set_posts={setPosts}
                />
              </li>
            ))
          : users &&
            users.map((user) => (
              <li className="searchPage__userItem">
                <div
                  className="searchPage__userInfo"
                  onClick={() => navigate(`/home/${user.username}`)}
                >
                  <img
                    className=""
                    src={user.profile_picture || EmptyUser}
                    alt=""
                  />
                  <p>{user.username}</p>
                </div>
              </li>
            ))}
      </ul>
    </div>
  );
}

export default SearchPage;
