import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import axios from "axios";
import { setUser } from "../../../store/slices/userSlice";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import "./LogInPage.scss";

function LogInPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/user/login/",
        formData
      );
      localStorage.setItem("accessToken", response.data.tokens.access);
      localStorage.setItem("refreshToken", response.data.tokens.refresh);
      const config = {
        headers: { Authorization: `Bearer ${response.data.tokens.access}` },
      };
      const response2 = await axios.get(
        "http://127.0.0.1:8000/api/post/likedPosts/",
        config
      );
      const response3 = await axios.get(
        `http://127.0.0.1:8000/api/user/userProfile/${response.data.username}/`,
        config
      );
      const response4 = await axios.get(
        `http://127.0.0.1:8000/api/user/subscriptions/${response.data.username}/`,
        config
      );
      dispatch(
        setUser({
          id: response.data.pk,
          username: response.data.username,
          avatar: response3.data.profile_picture || EmptyUser,
          likes: response2.data,
          subscriptions: response4.data,
        })
      );
      navigate(`/home/${response.data.username}`);
    } catch (error) {
      console.log(error.response?.data);
      Object.keys(error.response.data).forEach((field) => {
        const errorMessages = error.response.data[field];
        if (errorMessages && errorMessages.length > 0) {
          setError(errorMessages[0]);
        }
      });
    }
  };
  return (
    <div className="logInPage">
      <div className="logInPage__logInPageForm logInPageForm">
        <h2 className="logInPageForm__header">Войти</h2>
        <div className="logInPageForm__form">
          <Input
            placeHolder="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="logInPageForm__input"
          />
          <Input
            placeHolder="Пароль"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="logInPageForm__input"
          />
        </div>
        <div className="logInPageForm__buttons">
          {error && <p>{error}</p>}
          <Button
            text="Войти"
            option="blue"
            onClick={handleSubmit}
            className="logInPageForm__button"
          />
          <a className="logInPageForm__link" href="/signUp">
            Зарегистрироваться
          </a>
        </div>
      </div>
    </div>
  );
}

export default LogInPage;
