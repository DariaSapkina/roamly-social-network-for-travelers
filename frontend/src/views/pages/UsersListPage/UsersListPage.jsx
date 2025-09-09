import { useEffect, useState } from "react";
import "./UsersListPage.scss";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { subscribe, unsubscribe } from "../../../store/slices/userSlice";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import useAuth from "utils/useAuth";
import axiosInstance from "../../../utils/axios";

function UsersListPage({ option }) {
  const { username } = useParams();
  const userData = useSelector((state) => state.user);
  const [userList, setUserList] = useState([]);
  const [sortedUserList, setSortedUserList] = useState([]);
  const [input, setInput] = useState("");
  const { config } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  useEffect(() => {
    if (!config) return;
    const loadUserList = async () => {
      const whatData = option === "Подписки" ? "subscriptions" : "followers";
      try {
        const response = await axiosInstance.get(
          `http://127.0.0.1:8000/api/user/${whatData}/${username}/`,
          config
        );
        setUserList(response.data);
        setSortedUserList(response.data);
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    loadUserList();
  }, [username, option, config]);
  const handleChange = (e) => {
    setInput(e.target.value);
    setSortedUserList(
      userList.filter((user) =>
        user.name.toLowerCase().includes(e.target.value.toLowerCase())
      )
    );
  };
  const unsubscribeClick = async (id, username) => {
    if (!config) return;
    try {
      await axiosInstance.delete(
        `http://127.0.0.1:8000/api/user/unsubscribe/${id}/`,
        config
      );
      dispatch(unsubscribe({ name: username }));
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  const subscribeClick = async (id, username, profile_picture) => {
    if (!config) return;
    try {
      const requestData = { following: id };
      await axiosInstance.post(
        `http://127.0.0.1:8000/api/user/subscribe/`,
        requestData,
        config
      );
      dispatch(subscribe({ name: username, profile_picture: profile_picture }));
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  return (
    <div className="usersListPage">
      <div className="usersListPage__header">
        <p>{option}</p>
      </div>
      <div className="usersListPage__input">
        <Input
          placeHolder="Поиск"
          type="text"
          name="input"
          value={input}
          onChange={handleChange}
        />
      </div>
      <ul className="usersListPage__userList">
        {sortedUserList &&
          sortedUserList.map((user) => (
            <li className="usersListPage__userItem" key={user.user}>
              <div
                className="usersListPage__userInfo"
                onClick={() => navigate(`/home/${user.name}`)}
              >
                <img
                  className=""
                  src={user.profilePicture || EmptyUser}
                  alt=""
                />
                <p>{user.name}</p>
              </div>
              <div className="usersListPage__button">
                {userData.username === user.name ? (
                  <Button text="Это вы" option="white" />
                ) : userData.subscriptions.some(
                    (item) => item.name === user.name
                  ) ? (
                  <Button
                    text="Отписаться"
                    option="white"
                    onClick={() => unsubscribeClick(user.user, user.name)}
                  />
                ) : (
                  <Button
                    text="Подписаться"
                    option="blue"
                    onClick={() =>
                      subscribeClick(user.user, user.name, user.profilePicture)
                    }
                  />
                )}
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default UsersListPage;
