import "./ModalWindow.scss";
import {
  closeModal,
  closeCurrentPostLikesModal,
  closeCurrentPostCommentsModal,
} from "../../store/slices/modalActiveSlice";
import { useDispatch } from "react-redux";

function ModalWindow({ active, name, children }) {
  const dispatch = useDispatch();

  const handleOverlayClick = () => {
    if (name.startsWith("likes_")) {
      dispatch(closeCurrentPostLikesModal());
    } else if (name.startsWith("comments_")) {
      dispatch(closeCurrentPostCommentsModal());
    } else {
      dispatch(closeModal({ name }));
    }
  };

  return (
    <div
      className={active ? "modal-window active" : "modal-window"}
      onClick={() => handleOverlayClick()}
    >
      <div
        className="modal-window__content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-scrollable">{children}</div>
      </div>
    </div>
  );
}

export default ModalWindow;
