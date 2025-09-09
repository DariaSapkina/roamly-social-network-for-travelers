import { useNavigate } from "react-router-dom";
import AvatarUploader from "components/AvatarUploader/AvatarUploader";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import TextArea from "components/TextArea/TextArea";
import { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import "./SignUpFillProfilePage.scss";

function SignUpFillProfilePage() {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.user);
  const [formData, setFormData] = useState({
    profile_picture: "",
    bio: "",
    gender: "",
    birth_date: "",
  });
  const [error, setError] = useState(null);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleAvatarChange = (newAvatar) => {
    setFormData({ ...formData, profile_picture: newAvatar });
  };
  const handleSubmit = async (e) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (token) {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.patch(
          "http://127.0.0.1:8000/api/user/update/",
          formData,
          config
        );
        navigate(`/home/${userData.username}`);
      }
    } catch (error) {
      console.log(error.response?.data);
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
    <div className="signUpFillProfilePage">
      <div className="signUpFillProfilePage__signUpFillProfilePageForm signUpFillProfilePageForm">
        <AvatarUploader
          size={100}
          image={EmptyUser}
          name="profile_picture"
          value={formData.profile_picture}
          onAvatarChange={handleAvatarChange}
        />
        <div className="signUpFillProfilePageForm__inputs">
          <Input
            placeHolder="Дата рождения"
            type="date"
            name="birth_date"
            value={formData.birth_date}
            onChange={handleChange}
          />
          <fieldset className="signUpFillProfilePageForm__radioes">
            <div>
              <input
                type="radio"
                id="male"
                value="M"
                name="gender"
                onChange={handleChange}
              />
              <label htmlFor="male">Мужчина</label>
            </div>
            <div>
              <input
                type="radio"
                id="female"
                value="F"
                name="gender"
                onChange={handleChange}
              />
              <label htmlFor="female">Женщина</label>
            </div>
          </fieldset>
          <TextArea name="bio" value={formData.bio} onChange={handleChange} />
        </div>
        <div className="signUpFillProfilePageForm__buttons">
          {error && <p>{error}</p>}
          <Button
            className="signUpFillProfilePageForm__button"
            text="Сохранить"
            option="blue"
            onClick={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}

export default SignUpFillProfilePage;
