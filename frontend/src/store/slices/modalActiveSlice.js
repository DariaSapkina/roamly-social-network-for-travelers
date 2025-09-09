import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  createPostModal: false,
  commentsListModal: null,
  likesListModal: null,
};
const modalActiveSlice = createSlice({
  name: "modalActive",
  initialState,
  reducers: {
    closeAll(state) {
      state.createPostModal = false;
      state.createdPostNotificationModal = false;
      state.commentsListModal = null;
      state.likesListModal = null;
    },
    openModal(state, action) {
      state[`${action.payload.name}`] = true;
    },
    closeModal(state, action) {
      state[`${action.payload.name}`] = false;
    },
    openCurrentPostLikesModal(state, action) {
      state.likesListModal = action.payload.id_post;
    },
    closeCurrentPostLikesModal(state) {
      state.likesListModal = null;
    },
    openCurrentPostCommentsModal(state, action) {
      state.commentsListModal = action.payload.id_post;
    },
    closeCurrentPostCommentsModal(state) {
      state.commentsListModal = null;
    },
  },
});

export const {
  closeAll,
  closeModal,
  openModal,
  openCurrentPostLikesModal,
  closeCurrentPostLikesModal,
  openCurrentPostCommentsModal,
  closeCurrentPostCommentsModal,
} = modalActiveSlice.actions;
export default modalActiveSlice.reducer;
