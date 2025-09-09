import { Routes, Route } from "react-router-dom";
import FirstPage from "views/auth/FirstPage/FirstPage";
import LogInPage from "views/auth/LogInPage/LogInPage";
import SignUpPage from "views/auth/SignUpPage/SignUpPage";
import NotFoundPage from "views/utils/NotFoundPage/NotFoundPage";
import SignUpFillProfilePage from "views/auth/SignUpFillProfilePage/SignUpFillProfilePage";
import Layout from "components/Layout/Layout";
import ProfilePage from "views/pages/ProfilePage/ProfilePage";
import UsersListPage from "views/pages/UsersListPage/UsersListPage";
import ChatRoomPage from "views/pages/ChatRoomPage/ChatRoomPage";
import MessagesPage from "views/pages/MessagesPage/MessagesPage";
import NotificationPage from "views/pages/NotificationPage/NotificationPage";
import MapPage from "views/pages/MapPage/MapPage";
import RoutPage from "views/pages/RoutPage/RoutPage";
import FeedPage from "views/pages/FeedPage/FeedPage";
import SearchPage from "views/pages/SearchPage/SearchPage";
import "./index.scss";

function App() {
  return (
    <Routes>
      <Route path="*" element={<NotFoundPage />} />
      <Route path="/" element={<FirstPage />} />
      <Route path="/logIn" element={<LogInPage />} />
      <Route path="/signUp/" element={<SignUpPage />} />
      <Route
        path="/signUp/profileSetting"
        element={<SignUpFillProfilePage />}
      />
      <Route path="/home/:username/" element={<Layout />}>
        <Route index element={<ProfilePage />} />
        <Route
          path="subscriptions/"
          element={<UsersListPage option="Подписки" />}
        />
        <Route
          path="followers/"
          element={<UsersListPage option="Подписчики" />}
        />
        <Route path="chatRoom/:chat_id/" element={<ChatRoomPage />} />
        <Route path="chats/" element={<MessagesPage />} />
        <Route path="notification/" element={<NotificationPage />} />
        <Route path="map/" element={<MapPage />} />
        <Route path="rout/:lat/:lng" element={<RoutPage />} />
        <Route path="feed/" element={<FeedPage />} />
        <Route path="search/" element={<SearchPage />} />
      </Route>
    </Routes>
  );
}

export default App;
