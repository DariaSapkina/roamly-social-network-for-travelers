import Post from "components/Post/Post";
import { useEffect, useState } from "react";
import { useCallback } from "react";
import axiosInstance from "../../../utils/axios";
import useAuth from "utils/useAuth";
import EmptyUser from "../../../assets/img/EmptyUser.svg";

function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { config } = useAuth();
  useEffect(() => {
    if (!config) return;
    const loadFeed = async () => {
      try {
        const response = await axiosInstance.get(
          "http://127.0.0.1:8000/api/post/feed/?like_weight=0.5&comment_weight=0.3&follow_weight=10.0&age_weight=0.1&page=1",
          config
        );
        setPosts((prev) => [...prev, ...response.data.results]);
        setPage((prev) => prev + 1);
        if (!response.data.next) setHasMore(false);
      } catch (error) {
        console.log(error.response?.data);
      }
    };
    loadFeed();
  }, [config]);
  const loadNewFeed = useCallback(async () => {
    if (!config) return;
    if (!hasMore) return;
    const response = await axiosInstance.get(
      `http://127.0.0.1:8000/api/post/feed/?like_weight=0.5&comment_weight=0.3&follow_weight=10.0&age_weight=0.1&page=${page}`,
      config
    );
    if (response.status === 200) {
      setPosts((prev) => [...prev, ...response.data.results]);
      setPage((prev) => prev + 1);
      if (!response.data.next) setHasMore(false);
    }
  });
  useEffect(() => {
    const handleScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 1;
      if (nearBottom) {
        loadNewFeed();
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadNewFeed]);
  return (
    <div>
      <ul>
        {posts.map((post) => (
          <li key={post.pk}>
            <Post
              currentPost={post}
              author={{
                username: post.username,
                userAvatar: post.profile_picture || EmptyUser,
              }}
              set_posts={setPosts}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FeedPage;
