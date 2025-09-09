import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import axios from "axios";
import { setUser } from "../../../store/slices/userSlice";
import "./SignUpPage.scss";

function SignUpPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    checkPassword: "",
  });
  const [error, setError] = useState(null);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/user/register/",
        formData
      );
      localStorage.setItem("accessToken", response.data.tokens.access);
      localStorage.setItem("refreshToken", response.data.tokens.refresh);
      dispatch(
        setUser({
          id: response.data.id,
          username: response.data.username,
          avatar: null,
          likes: [],
          subscriptions: [],
          newNotification: 0,
          newMesseges: [],
        })
      );
      navigate("/signUp/profileSetting");
    } catch (error) {
      if (error.response && error.response.data) {
        Object.keys(error.response.data).forEach((field) => {
          const errorMesseges = error.response.data[field];
          if (errorMesseges && errorMesseges.length > 0) {
            setError(errorMesseges[0]);
          }
        });
      }
    }
  };
  return (
    <div className="signUpPage">
      <div className="signUpPage__signUpPageForm signUpPageForm">
        <h2 className="signUpPageForm__header">Зарегистрироваться</h2>
        <div className="signUpPageForm__form">
          <Input
            placeHolder="Логин"
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="signUpPageForm__input"
          />
          <Input
            placeHolder="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="signUpPageForm__input"
          />
          <Input
            placeHolder="Пароль"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="signUpPageForm__input"
          />
          <Input
            placeHolder="Повтори пароль"
            type="password"
            name="checkPassword"
            value={formData.checkPassword}
            onChange={handleChange}
            className="signUpPageForm__input"
          />
        </div>
        <div className="signUpPageForm__buttons">
          {error && <p>{error}</p>}
          <Button
            text="Зарегистрироваться"
            option="blue"
            onClick={handleSubmit}
            className="signUpPageForm__button"
          />
          <a className="signUpPageForm__link" href="/logIn">
            Войти
          </a>
        </div>
      </div>
    </div>
  );
}

export default SignUpPage;
