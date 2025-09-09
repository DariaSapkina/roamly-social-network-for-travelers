import { useEffect, useRef, useState } from "react";
import "./ChatRoomPage.scss";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { format } from "date-fns";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { readAllMessageInChat } from "../../../store/slices/userSlice";
import axiosInstance from "../../../utils/axios";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";

function ChatRoomPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [newMessages, setNewMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const socketRef = useRef(null);
  const userData = useSelector((state) => state.user);
  const bottomRef = useRef(null);
  const messageListRef = useRef(null);
  const { chat_id } = useParams();
  const [chatInfo, setChatInfo] = useState({});
  const [sendMessageClick, setSendMessageClick] = useState(false);
  const [loadHistoryMess, setLoadHistoryMess] = useState(false);
  const dispatch = useDispatch();
  const { config } = useAuth();
  useEffect(() => {
    const socket = async () => {
      const token = localStorage.getItem("accessToken");
      const socket = new WebSocket(
        `ws://localhost:8000/ws/chat/${chat_id}/?token=${token}`
      );
      socketRef.current = socket;
      socket.onopen = () => {
        console.log("Подключено");
      };
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log("Получено сообщение:", data.message);
        setNewMessages((prev) => [...prev, data.message]);
        if (data.message.name === userData.username) {
          setMessages((prevMessages) => [
            ...prevMessages.map((message) =>
              message.name === userData.username
                ? message
                : { ...message, is_read: true }
            ),
            data.message,
          ]);
        } else {
          setMessages((prevMessages) => [
            ...prevMessages.map((message) =>
              message.name === userData.username
                ? { ...message, is_read: true }
                : message
            ),
            data.message,
          ]);
        }
        setSendMessageClick(false);
      };
      socket.onerror = (e) => {
        console.error("Ошибка WebSocket", e);
      };
      socket.onclose = () => {
        console.warn("WebSocket закрыт");
      };
      return () => {
        socket.close();
      };
    };
    socket();
  }, []);
  useEffect(() => {
    if (!config) return;
    const loadHistory = async () => {
      try {
        const response = await axiosInstance.get(
          `http://127.0.0.1:8000/api/communication/${chat_id}/messages/?page=1`,
          config
        );
        const response2 = await axiosInstance.get(
          `http://127.0.0.1:8000/api/communication/${chat_id}/`,
          config
        );
        setMessages((prev) => [...response.data.results.reverse(), ...prev]);
        setPage((prev) => prev + 1);
        if (!response.data.next) setHasMore(false);
        setChatInfo(response2.data);
        setLoadHistoryMess(true);
        dispatch(
          readAllMessageInChat({
            name:
              response2.data.user1 !== userData.id
                ? response2.data.usernameUser1
                : response2.data.usernameUser2,
          })
        );
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    loadHistory();
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [config]);
  useEffect(() => {
    const scroll = () => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    scroll();
  }, [sendMessageClick, loadHistoryMess, newMessages]);
  const loadMessages = useCallback(async () => {
    if (!config) return;
    if (!hasMore) return;
    const response = await axiosInstance.get(
      `http://127.0.0.1:8000/api/communication/${chat_id}/messages/?page=${page}`,
      config
    );
    if (response.status === 200) {
      setMessages((prev) => [...response.data.results.reverse(), ...prev]);
      setPage((prev) => prev + 1);
      if (!response.data.next) setHasMore(false);
    }
  });
  useEffect(() => {
    const container = messageListRef.current;
    const handleScroll = () => {
      if (container.scrollTop === 0 && hasMore) {
        const currentHeight = container.scrollHeight;
        loadMessages().then(() => {
          setTimeout(() => {
            const newHeight = container.scrollHeight;
            container.scrollTop = newHeight - currentHeight;
          }, 0);
        });
      }
    };
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }
    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
    };
  }, [loadMessages]);
  const sendMessage = () => {
    if (input.trim()) {
      if (
        socketRef.current &&
        socketRef.current.readyState === WebSocket.OPEN
      ) {
        const message = { message: input };
        socketRef.current.send(JSON.stringify(message));
        setSendMessageClick(true);
        setInput("");
      } else {
        console.error("WebSocket не подключен");
      }
    }
  };
  function formatDate(dateString) {
    const inputDate = new Date(dateString);
    const today = new Date();
    if (inputDate.getDate() === today.getDate())
      return format(new Date(dateString), "HH:mm");
    else return format(new Date(dateString), "dd.MM");
  }
  return (
    <div className="chatRoomPage">
      <div className="chatRoomPage__header">
        <img
          src={
            chatInfo.user1 !== userData.id
              ? chatInfo.avatarUser1 || EmptyUser
              : chatInfo.avatarUser2 || EmptyUser
          }
          alt=""
        />
        <p>
          {chatInfo.user1 !== userData.id
            ? chatInfo.usernameUser1
            : chatInfo.usernameUser2}
        </p>
      </div>
      <div className="chatRoomPage__messageList" ref={messageListRef}>
        {messages.map((message) => (
          <div
            className={`chatRoomPage__messageItem ${
              message.name === userData.username
                ? message.is_read
                  ? "chatRoomPage__messageItem--right"
                  : "chatRoomPage__messageItem--rightNotRead"
                : message.isRead
                ? "chatRoomPage__messageItem--left"
                : "chatRoomPage__messageItem--leftNotRead"
            }`}
            key={message.id}
          >
            <p className="chatRoomPage__content">{message.message_text}</p>
            <p className="chatRoomPage__date">{formatDate(message.send_at)}</p>
          </div>
        ))}
        <div ref={bottomRef}></div>
      </div>
      <div className="chatRoomPage__input">
        <Input
          placeHolder="Введите текст..."
          name="input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="chatRoomPage__button">
          <Button text=">" option="curcle" onClick={() => sendMessage()} />
        </div>
      </div>
    </div>
  );
}

export default ChatRoomPage;
