import { useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useDispatch } from "react-redux";
import {
  setNewNotification,
  setNewMessages,
  addNotification,
  addMessages,
} from "../store/slices/userSlice";
import useAuth from "./useAuth";
import axiosInstance from "./axios";

function NotificationListener() {
  const dispatch = useDispatch();
  const { config } = useAuth();
  useEffect(() => {
    if (!config) return;
    const token = localStorage.getItem("accessToken");
    const socket = new WebSocket(
      `ws://localhost:8000/ws/notifications/?token=${token}`
    );
    socket.onopen = () => {
      console.log("Уведомления сообщений подключены");
    };
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      toast.info(data.message.notify_mess);
      dispatch(addMessages({ name: data.message.senderName }));
    };
    socket.onerror = (error) => {
      console.error("Ошибка WebSocket уведомлений сообщений:", error);
    };
    socket.onclose = () => {
      console.warn("WebSocket уведомлений сообщений закрыт");
    };
    return () => {
      socket.close();
    };
  }, [config, dispatch]);

  useEffect(() => {
    if (!config) return;
    const token = localStorage.getItem("accessToken");
    const socket = new WebSocket(
      `ws://localhost:8000/ws/notificationsAll/?token=${token}`
    );
    socket.onopen = () => {
      console.log("Уведомления подключены");
    };
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      toast.info(data.message);
      dispatch(addNotification());
    };
    socket.onerror = (error) => {
      console.error("Ошибка WebSocket уведомлений:", error);
    };
    socket.onclose = () => {
      console.warn("WebSocket уведомлений закрыт");
    };
    return () => {
      socket.close();
    };
  }, [config, dispatch]);

  useEffect(() => {
    if (!config) return;
    const loadData = async () => {
      try {
        const response1 = await axiosInstance.get(
          `http://127.0.0.1:8000/api/communication/notReadMessages/`,
          config
        );
        dispatch(setNewMessages({ data: response1.data }));
        const response2 = await axiosInstance.get(
          `http://127.0.0.1:8000/api/communication/notReadNotificationList/`,
          config
        );
        dispatch(setNewNotification({ data: response2.data }));
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    loadData();
  }, [config, dispatch]);
  return <ToastContainer position="top-right" />;
}

export default NotificationListener;
