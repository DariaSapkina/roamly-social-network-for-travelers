import { useNavigate } from "react-router-dom";
import Logo from "components/Logo/Logo";
import Button from "components/Button/Button";
import "./FirstPage.scss";

function FirstPage() {
  const navigate = useNavigate();
  return (
    <div className="firstPage">
      <div className="firstPage__firstPageForm firstPageForm">
        <div className="firstPageForm__imgSection" />
        <div className="firstPageForm__formSection formSection">
          <Logo className="formSection__logo" />
          <div className="formSection__buttons">
            <Button
              text="Войти"
              option="white"
              className="formSection__buttton"
              onClick={() => navigate("/logIn")}
            />
            <Button
              text="Зарегистрироваться"
              option="blue"
              className="formSection__buttton"
              onClick={() => navigate("/signUp")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FirstPage;
