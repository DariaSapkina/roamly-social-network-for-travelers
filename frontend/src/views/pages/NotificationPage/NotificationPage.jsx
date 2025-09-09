import { useEffect, useState } from "react";
import "./NotificationPage.scss";
import { useDispatch } from "react-redux";
import { readAllNotification } from "../../../store/slices/userSlice";
import { format } from "date-fns";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import axiosInstance from "../../../utils/axios";

function NotificationPage() {
  const dispatch = useDispatch();
  const [notification, setNotification] = useState([]);
  const { config } = useAuth();
  useEffect(() => {
    if (!config) return;
    const loadNotidication = async () => {
      try {
        const response = await axiosInstance.get(
          `http://127.0.0.1:8000/api/communication/notificationList/`,
          config
        );
        setNotification(response.data);
        await axiosInstance.patch(
          `http://127.0.0.1:8000/api/communication/notificationsAllRead/`,
          {},
          config
        );
        dispatch(readAllNotification());
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    loadNotidication();
  }, [config, dispatch]);
  function formatDate(dateString) {
    const inputDate = new Date(dateString);
    const today = new Date();
    if (inputDate.getDate() === today.getDate())
      return format(new Date(dateString), "HH:mm");
    else return format(new Date(dateString), "dd.MM");
  }
  return (
    <div className="notificationPage">
      <div className="notificationPage__header">
        <p>Уведомления</p>
      </div>
      <ul className="notificationPage__list">
        {notification &&
          notification.map((notification) => (
            <li className="notificationPage__item" key={notification.id}>
              <div className="notificationPage__info">
                <img
                  className="notificationPage__userAvatar"
                  src={notification.sender_avatar || EmptyUser}
                  alt=""
                />
                <p>
                  {notification.message_text}{" "}
                  <i>{formatDate(notification.send_at)}</i>{" "}
                </p>
              </div>
              {notification.post_img && (
                <img
                  className="notificationPage__postImg"
                  src={notification.post_img}
                  alt=""
                />
              )}
            </li>
          ))}
      </ul>
    </div>
  );
}

export default NotificationPage;
