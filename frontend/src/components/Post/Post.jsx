import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Trash from "components/icons/Trash";
import Like from "components/icons/Like";
import Comment from "components/icons/Comment";
import { format } from "date-fns";
import { useDispatch } from "react-redux";
import { like, unlike } from "../../store/slices/userSlice";
import {
  openCurrentPostLikesModal,
  openCurrentPostCommentsModal,
} from "../../store/slices/modalActiveSlice";
import ModalWindow from "components/ModalWindow/ModalWindow";
import LikesListModal from "views/modals/LikesListModal/LikesListModal";
import CommentsListModal from "views/modals/CommentsListModal/CommentsListModal";
import "./Post.scss";
import { useNavigate } from "react-router-dom";
import useAuth from "utils/useAuth";
import axiosInstance from "../../utils/axios";

function Post({ currentPost, author, set_posts }) {
  const userData = useSelector((state) => state.user);
  const post = currentPost;
  const { config } = useAuth();
  const modal = useSelector((state) => state.modal);
  const isAuthor = userData.id === post.user;
  const [likes, setLikes] = useState([]);
  const [likedPosts, setLikedPosts] = useState(
    userData.likes.map((item) => item.post)
  );
  const [comments, setComments] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  console.log(currentPost);

  function formatDate(dateString) {
    return format(new Date(dateString), "dd.MM.yyyy HH:mm");
  }

  useEffect(() => {
    console.log();
    if (!config) return;
    const getInfoAboutPost = async () => {
      try {
        const response = await axiosInstance.get(
          `http://127.0.0.1:8000/api/post/likeList/${post.pk}/`,
          config
        );
        const response2 = await axiosInstance.get(
          `http://127.0.0.1:8000/api/post/commentList/${post.pk}/`,
          config
        );
        setLikes(response.data);
        setComments(response2.data);
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    getInfoAboutPost();
  }, [post.pk, config]);

  const likeClick = async (post_id) => {
    if (!config) return;
    try {
      if (likedPosts.includes(post_id)) {
        await axiosInstance.delete(
          `http://127.0.0.1:8000/api/post/dislike/${post_id}/`,
          config
        );
        setLikes((prev) =>
          prev.filter((item) => item.username !== userData.username)
        );
        setLikedPosts((prev) => prev.filter((id) => id !== post_id));
        dispatch(
          unlike({
            post_id: post_id,
          })
        );
      } else {
        await axiosInstance.post(
          "http://127.0.0.1:8000/api/post/like/",
          { user: userData.id, post: post_id },
          config
        );
        setLikes((prev) => [
          ...prev,
          {
            username: userData.username,
            profile_picture: userData.avatar,
            post: post_id,
          },
        ]);
        setLikedPosts((prev) => [...prev, post_id]);
        dispatch(
          like({
            post_id: post_id,
          })
        );
      }
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const deletePost = async (post_id) => {
    if (!config) return;
    try {
      if (isAuthor) {
        await axiosInstance.delete(
          `http://127.0.0.1:8000/api/post/delete/${post_id}/`,
          config
        );
        set_posts((prev) => prev.filter((item) => item.pk !== post_id));
      }
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  return (
    <div className="post">
      <div className="post__header">
        <div className="post__userInfo">
          <img src={author.userAvatar} alt="" className="post__userAvatar" />
          <p className="post__username">{author.username}</p>
        </div>
        {isAuthor ? (
          <button
            className="post__buttonDelete"
            onClick={() => deletePost(post.pk)}
          >
            <Trash />
          </button>
        ) : (
          ""
        )}
      </div>
      <img src={post.file_path} alt="" className="post__img" />
      <div className="post__buttons">
        <div className="post__likeInfo">
          <button
            className={`post__buttonLike ${
              likedPosts.includes(post.pk) ? "liked" : ""
            }`}
            onClick={() => likeClick(post.pk)}
          >
            <Like />
          </button>
          <p
            className="post__countLike"
            onClick={() =>
              dispatch(openCurrentPostLikesModal({ id_post: post.pk }))
            }
          >
            {likes.length}
          </p>
        </div>
        <div className="post__commentInfo">
          <button
            className="post__buttonComment"
            onClick={() =>
              dispatch(openCurrentPostCommentsModal({ id_post: post.pk }))
            }
          >
            <Comment />
          </button>
          <p
            className="post__countComment"
            onClick={() =>
              dispatch(openCurrentPostCommentsModal({ id_post: post.pk }))
            }
          >
            {comments.length}
          </p>
        </div>
      </div>
      <p className="post__text">{post.post_text}</p>
      <div className="">
        {post.location_name && (
          <p
            className="post__location"
            onClick={() =>
              navigate(
                `/home/${userData.username}/rout/${post.location_lat}/${post.location_lon}`
              )
            }
          >
            {post.location_name}
          </p>
        )}
        <p className="post__date">{formatDate(post.created_at)}</p>
      </div>
      <ModalWindow
        active={modal.likesListModal === post.pk}
        name={`likes_${post.pk}`}
      >
        <LikesListModal listOfUsers={likes} />
      </ModalWindow>
      <ModalWindow
        active={modal.commentsListModal === post.pk}
        name={`comments_${post.pk}`}
      >
        <CommentsListModal
          listOfComments={comments}
          postAuthorUsername={author.username}
          postId={post.pk}
          setListOfComments={setComments}
        />
      </ModalWindow>
    </div>
  );
}

export default Post;
