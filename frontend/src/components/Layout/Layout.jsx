import { Outlet } from "react-router-dom";
import Logo from "components/Logo/Logo";
import Home from "components/icons/Home";
import Search from "components/icons/Search";
import Message from "components/icons/Message";
import Heart from "components/icons/Heart";
import Add from "components/icons/Add";
import Profile from "components/icons/Profile";
import Logout from "components/icons/Logout";
import { Link, useLocation } from "react-router-dom";
import ModalWindow from "components/ModalWindow/ModalWindow";
import { useDispatch, useSelector } from "react-redux";
import { openModal } from "../../store/slices/modalActiveSlice";
import CreatePostModal from "views/modals/CreatePostModal/CreatePostModal";
import { useNavigate } from "react-router-dom";
import "./Layout.scss";
import NotificationListener from "utils/NotificationListener";
import useAuth from "utils/useAuth";
import axios from "axios";
import { removeUser } from "../../store/slices/userSlice";
import axiosInstance from "../../utils/axios";

function Layout() {
  const location = useLocation();
  const dispatch = useDispatch();
  const modal = useSelector((state) => state.modal);
  const userData = useSelector((state) => state.user);
  const navigate = useNavigate();
  const { config } = useAuth();

  const logout = async () => {
    if (!config) return;
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      await axiosInstance.post(
        "http://127.0.0.1:8000/api/user/logout/",
        { refresh: refreshToken },
        config
      );
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      dispatch(removeUser());
      navigate("/");
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  return (
    <div className="layout">
      <nav className="layout__menu menu">
        <div className="menu__list">
          <div className="menu__list menu__list-up">
            <Link className="menu__logo" to="/home/">
              <Logo textAlign="left" className="logo" />
            </Link>
            <div className="menu__list-right">
              <button
                className={`menu__item ${
                  location.pathname === `/home/${userData.username}/search`
                    ? "active"
                    : ""
                }`}
                onClick={() => navigate(`/home/${userData.username}/search`)}
              >
                <Search className="menu__icon" />
                <p className="menu__title">Поиск</p>
              </button>
              <button
                className={`menu__item ${
                  location.pathname ===
                  `/home/${userData.username}/notification/`
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  navigate(`/home/${userData.username}/notification/`)
                }
              >
                <div className="menu__itemIcon">
                  <Heart className="menu__icon" />
                  {userData.newNotification > 0 && (
                    <div className="menu__badge">
                      {userData.newNotification}
                    </div>
                  )}
                </div>
                <p className="menu__title">Уведомления</p>
              </button>
              <button
                className={`menu__item ${
                  location.pathname === `/home/${userData.username}/chats`
                    ? "active"
                    : ""
                }`}
                onClick={() => navigate(`/home/${userData.username}/chats`)}
              >
                <div className="menu__itemIcon">
                  <Message className="menu__icon" />
                  {userData.newMesseges.length > 0 && (
                    <div className="menu__badge">
                      {userData.newMesseges.length}
                    </div>
                  )}
                </div>
                <p className="menu__title">Сообщения</p>
              </button>
            </div>
          </div>
          <div className="menu__list menu__list-down">
            <button
              className={`menu__item ${
                location.pathname === `/home/${userData.username}/feed`
                  ? "active"
                  : ""
              }`}
              onClick={() => navigate(`/home/${userData.username}/feed`)}
            >
              <Home className="menu__icon" />
              <p className="menu__title">Главная</p>
            </button>
            <button
              className={`menu__item ${
                location.pathname === "/home/addPost" ? "active" : ""
              }`}
              onClick={() => dispatch(openModal({ name: "createPostModal" }))}
            >
              <Add className="menu__icon" />
              <p className="menu__title">Создать</p>
            </button>
            <button
              className={`menu__item ${
                location.pathname === `/home/${userData.username}`
                  ? "active"
                  : ""
              }`}
              onClick={() => navigate(`/home/${userData.username}`)}
            >
              <Profile className="menu__icon" />
              <p className="menu__title">Профиль</p>
            </button>
          </div>
        </div>
        <button
          className="menu__item menu__item-logOut"
          onClick={() => logout()}
        >
          <Logout className="menu__icon" />
          <p className="menu__title">Выйти</p>
        </button>
      </nav>
      <div className="layout__outlet">
        <div className="layout__border">
          <Outlet />
        </div>
      </div>
      <ModalWindow active={modal.createPostModal} name="createPostModal">
        <CreatePostModal />
      </ModalWindow>
      <NotificationListener />
    </div>
  );
}

export default Layout;
