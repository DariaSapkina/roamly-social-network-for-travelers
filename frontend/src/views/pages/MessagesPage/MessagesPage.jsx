import { useEffect, useState } from "react";
import "./MessagesPage.scss";
import { useNavigate } from "react-router-dom";
import Input from "components/Input/Input";
import { format } from "date-fns";
import { useSelector } from "react-redux";
import axiosInstance from "../../../utils/axios";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";

function MessagesPage() {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [orderedChats, setOrderedChats] = useState([]);
  const [input, setInput] = useState("");
  const userData = useSelector((state) => state.user);
  const { config } = useAuth();
  useEffect(() => {
    if (!config) return;
    const chats = async () => {
      try {
        const response = await axiosInstance.get(
          "http://127.0.0.1:8000/api/communication/allChats",
          config
        );
        setChats(response.data);
        setOrderedChats(response.data);
        console.log(response.data);
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    chats();
  }, [config]);
  function formatDate(dateString) {
    const inputDate = new Date(dateString);
    const today = new Date();
    if (inputDate.getDate() === today.getDate())
      return format(new Date(dateString), "HH:mm");
    else return format(new Date(dateString), "dd.MM");
  }
  const handleChange = (e) => {
    setInput(e.target.value);
    setOrderedChats(
      chats.filter((chat) =>
        chat.companion.name.toLowerCase().includes(e.target.value.toLowerCase())
      )
    );
  };
  return (
    <div className="messagesPage">
      <div className="messagesPage__header">
        <p>Ваши сообщения</p>
      </div>
      <div className="messagesPage__input">
        <Input
          placeHolder="Поиск"
          type="text"
          name="input"
          value={input}
          onChange={handleChange}
        />
      </div>
      <ul className="messagesPage__chatList">
        {orderedChats &&
          orderedChats.map((chat) => (
            <li
              className={`messagesPage__chatItem messagesPage__chatItem${
                chat.last_message
                  ? chat.last_message.is_read ||
                    chat.last_message.sender === userData.id
                    ? ""
                    : "--notRead"
                  : ""
              }`}
              key={chat.id}
              onClick={() =>
                navigate(`/home/${userData.username}/chatRoom/${chat.pk}/`)
              }
            >
              <img
                src={chat.companion.avatar || EmptyUser}
                alt=""
                className="usersListPage__img"
              />
              <div className="messagesPage__userInfo">
                <div className="messagesPage__info">
                  <b>{chat.companion.name}</b>
                  {chat.last_message && (
                    <p className="messagesPage__date">
                      {formatDate(chat.last_message.send_at)}
                    </p>
                  )}
                </div>
                {chat.last_message && (
                  <p className="messagesPage__date">
                    {chat.last_message.message_text}
                  </p>
                )}
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default MessagesPage;
