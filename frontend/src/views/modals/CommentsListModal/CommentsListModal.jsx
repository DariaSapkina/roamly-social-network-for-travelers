import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import Input from "components/Input/Input";
import Button from "components/Button/Button";
import Trash from "components/icons/Trash";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import "./CommentsListModal.scss";
import axiosInstance from "../../../utils/axios";

function CommentsListModal({
  listOfComments,
  setListOfComments,
  postAuthorUsername,
  postId,
}) {
  const { config } = useAuth();
  const userData = useSelector((state) => state.user);
  const isPostAuthor = userData.username === postAuthorUsername;
  const [myComment, setMyComment] = useState("");

  const bottomRef = useRef(null);
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  const handleChange = (e) => {
    setMyComment(e.target.value);
  };

  const sendComment = async (post_id) => {
    if (!config) return;
    try {
      const commentRequest = {
        post: post_id,
        comment: myComment,
      };
      const response_comment = await axiosInstance.post(
        "http://127.0.0.1:8000/api/post/comment/",
        commentRequest,
        config
      );
      const comment = {
        pk: response_comment.data.pk,
        username: userData.username,
        profile_picture: userData.avatar,
        created_at: response_comment.data.created_at,
        comment: myComment,
      };
      setListOfComments((prev) => [...prev, comment]);
      setMyComment("");
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [listOfComments]);

  const deleteComment = async (comment_id) => {
    if (!config) return;
    try {
      await axiosInstance.delete(
        `http://127.0.0.1:8000/api/post/uncomment/${comment_id}/`,
        config
      );
      setListOfComments((prev) =>
        prev.filter((item) => item.pk !== comment_id)
      );
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  return (
    <div className="commentsListModal">
      <ul className="likesListModal__list">
        {listOfComments &&
          listOfComments.map((comment) => (
            <li className="commentsListModal__comment" key={comment.pk}>
              <div className="commentsListModal__commentHeader">
                <div className="commentsListModal__userInfo">
                  <img src={comment.profile_picture || EmptyUser} alt="" />
                  <p>{comment.username}</p>
                </div>
                {isPostAuthor || userData.username === comment.username ? (
                  <button
                    className="commentsListModal__buttonDelete"
                    onClick={() => deleteComment(comment.pk)}
                  >
                    <Trash />
                  </button>
                ) : (
                  ""
                )}
              </div>
              <p className="commentsListModal__text">{comment.comment} </p>
            </li>
          ))}
      </ul>
      <div className="commentsListModal__input" ref={bottomRef}>
        <Input
          placeHolder="Комментарий"
          name="myComment"
          type="text"
          value={myComment}
          onChange={handleChange}
        />
        <div className="commentsListModal__button">
          <Button
            text=">"
            option="curcle"
            onClick={() => sendComment(postId)}
          />
        </div>
      </div>
    </div>
  );
}

export default CommentsListModal;
