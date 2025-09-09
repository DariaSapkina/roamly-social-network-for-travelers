import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Button from "components/Button/Button";
import Post from "components/Post/Post";
import Message from "components/icons/Message";
import { useDispatch } from "react-redux";
import { subscribe, unsubscribe } from "../../../store/slices/userSlice";
import { useNavigate } from "react-router-dom";
import useAuth from "utils/useAuth";
import "./ProfilePage.scss";
import axiosInstance from "../../../utils/axios";
import EmptyUser from "../../../assets/img/EmptyUser.svg";

function ProfilePage() {
  const { config } = useAuth();
  const userData = useSelector((state) => state.user);
  const [isSubscription, setIsSubscription] = useState(false);
  const { username } = useParams();
  const [profile, setProfile] = useState({
    pk: "",
    username: "",
    profile_picture: "",
    bio: "",
  });
  const [posts, setPosts] = useState([]);
  const [subscription, setSubscription] = useState({
    followers_count: 0,
    subscriptions_count: 0,
  });
  const isCurrentUser = userData.username === username;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    if (!config) return;
    const getProfile = async () => {
      try {
        const response_profile = await axiosInstance.get(
          `http://127.0.0.1:8000/api/user/userProfile/${username}/`,
          config
        );
        setProfile({
          pk: response_profile.data.pk,
          username: response_profile.data.username,
          profile_picture: response_profile.data.profile_picture || EmptyUser,
          bio: response_profile.data.bio,
        });
        const response_posts = await axiosInstance.get(
          `http://127.0.0.1:8000/api/post/posts/${username}/`,
          config
        );
        setPosts(response_posts.data);
        const response_subscriptionCount = await axiosInstance.get(
          `http://127.0.0.1:8000/api/user/subscriptionsCount/${response_profile.data.pk}/`,
          config
        );
        setSubscription(response_subscriptionCount.data);
        setIsSubscription(
          isCurrentUser
            ? false
            : userData.subscriptions.some((item) => item.name === username)
        );
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    getProfile();
  }, [username, config, isCurrentUser, userData.subscriptions]);
  const unsubscribeClick = async () => {
    if (!config) return;
    try {
      await axiosInstance.delete(
        `http://127.0.0.1:8000/api/user/unsubscribe/${profile.pk}/`,
        config
      );
      dispatch(unsubscribe({ name: profile.username }));
      const followers = subscription.followers_count - 1;
      const subs = subscription.subscriptions_count;
      setSubscription({
        followers_count: followers,
        subscriptions_count: subs,
      });
      setIsSubscription(false);
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  const subscribeClick = async () => {
    if (!config) return;
    try {
      const requestData = { following: profile.pk };
      await axiosInstance.post(
        `http://127.0.0.1:8000/api/user/subscribe/`,
        requestData,
        config
      );
      dispatch(
        subscribe({
          name: profile.username,
          profilePicture: profile.profile_picture,
        })
      );
      const followers = subscription.followers_count + 1;
      const subs = subscription.subscriptions_count;
      setSubscription({
        followers_count: followers,
        subscriptions_count: subs,
      });
      setIsSubscription(true);
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  const [allChats, setAllChats] = useState([]);
  const newChat = async () => {
    if (!config) return;
    try {
      const requestData = { user2: profile.pk };
      const response = await axiosInstance.post(
        `http://127.0.0.1:8000/api/communication/chat-create/`,
        requestData,
        config
      );
      console.log(response.data);
      navigate(`/home/${userData.username}/chatRoom/${response.data.pk}/`);
    } catch (error) {
      console.log(error.response?.data);
    }
  };
  return (
    <div className="profilePage">
      <div className="profilePage__profileHeader profileHeader">
        <p className="profileHeader__username">{profile.username}</p>
        <div className="profileHeader__pictureContainer">
          <img
            className="profileHeader__picture"
            src={profile.profile_picture || EmptyUser}
            alt="Аватар профиля"
          />
        </div>
        {profile.bio && <p>{profile.bio}</p>}
        <div className="profileHeader__info">
          <p>
            <b>{posts.length}</b> посты
          </p>
          <p
            className="profileHeader__info-followers"
            onClick={() => navigate(`/home/${profile.username}/followers/`)}
          >
            <b>{subscription.followers_count}</b> подписчики
          </p>
          <p
            className="profileHeader__info-subscription"
            onClick={() => navigate(`/home/${profile.username}/subscriptions/`)}
          >
            <b>{subscription.subscriptions_count}</b> подписки
          </p>
        </div>
        <div className="profileHeader__button">
          <Button
            text={isCurrentUser ? "Моя карта путешествий" : "Карта путешествий"}
            option={isCurrentUser ? "blue" : "white"}
            onClick={() => navigate(`/home/${username}/map/`)}
          />
          {!isCurrentUser && (
            <div className="profileHeader__buttonsOtherUser">
              {isSubscription ? (
                <Button
                  text="Отписаться"
                  option="white"
                  onClick={() => unsubscribeClick()}
                />
              ) : (
                <Button
                  text="Подписаться"
                  option="blue"
                  onClick={() => subscribeClick()}
                />
              )}
              <div
                className="profileHeader__messageButton"
                onClick={() => newChat()}
              >
                <Message />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="profilePage__profilePosts profilePosts">
        {posts &&
          posts.map((post) => (
            <div className="profilePosts__post" key={post.pk}>
              <Post
                currentPost={post}
                author={{
                  username: profile.username,
                  userAvatar: profile.profile_picture,
                }}
                set_posts={setPosts}
              />
            </div>
          ))}
      </div>
    </div>
  );
}

export default ProfilePage;
