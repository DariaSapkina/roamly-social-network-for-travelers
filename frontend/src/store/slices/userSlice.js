import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  id: null,
  username: null,
  avatar: null,
  likes: [],
  subscriptions: [],
  newNotification: 0,
  newMesseges: [],
};
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action) {
      state.id = action.payload.id;
      state.username = action.payload.username;
      state.avatar = action.payload.avatar;
      state.likes = action.payload.likes;
      state.subscriptions = action.payload.subscriptions;
      state.newNotification = 0;
      state.newMesseges = [];
    },
    removeUser(state) {
      state.id = null;
      state.username = null;
      state.avatar = null;
      state.likes = [];
      state.subscriptions = [];
      state.newNotification = 0;
      state.newMesseges = [];
    },
    like(state, action) {
      state.likes.push({ post: action.payload.post_id });
    },
    unlike(state, action) {
      state.likes = state.likes.filter(
        (item) => item.post !== action.payload.post_id
      );
    },
    subscribe(state, action) {
      state.subscriptions.push({
        name: action.payload.name,
        profilePicture: action.payload.profilePicture,
      });
    },
    unsubscribe(state, action) {
      state.subscriptions = state.subscriptions.filter(
        (item) => item.name !== action.payload.name
      );
    },
    setNewNotification(state, action) {
      state.newNotification = action.payload.data.length;
    },
    addNotification(state) {
      state.newNotification += 1;
    },
    setNewMessages(state, action) {
      state.newMesseges = action.payload.data;
    },
    addMessages(state, action) {
      state.newMesseges.push({ name: action.payload.name });
    },
    readAllMessageInChat(state, action) {
      state.newMesseges = state.newMesseges.filter(
        (item) => item.name !== action.payload.name
      );
    },
    readAllNotification(state) {
      state.newNotification = 0;
    },
  },
});

export const {
  setUser,
  removeUser,
  like,
  unlike,
  subscribe,
  unsubscribe,
  setNewNotification,
  setNewMessages,
  readAllNotification,
  addNotification,
  addMessages,
  readAllMessageInChat,
} = userSlice.actions;
export default userSlice.reducer;
