import Button from "components/Button/Button";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { closeCurrentPostLikesModal } from "../../../store/slices/modalActiveSlice";
import EmptyUser from "../../../assets/img/EmptyUser.svg";
import "./LikesListModal.scss";

function LikesListModal({ listOfUsers }) {
  const userData = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const click = (username) => {
    navigate(`/home/${username}`);
    dispatch(closeCurrentPostLikesModal());
  };

  return (
    <div className="likesListModal">
      <div className="likesListModal__header">
        <p>Лайки</p>
      </div>
      <ul className="likesListModal__list">
        {listOfUsers &&
          listOfUsers.map((like) => (
            <li className="likesListModal__like" key={like.username}>
              <div className="likesListModal__profileInfo">
                <img
                  src={like.profile_picture || EmptyUser}
                  alt="avatar"
                  onClick={() => click(like.username)}
                />
                <p onClick={() => click(like.username)}>{like.username}</p>
              </div>
              <div className="likesListModal__button">
                <Button
                  text={
                    like.username === userData.username
                      ? "Это вы"
                      : "Перейти в профиль"
                  }
                  option={
                    like.username === userData.username ? "white" : "blue"
                  }
                  onClick={() => click(like.username)}
                />
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default LikesListModal;
