from django.urls import path
from .views import *

urlpatterns = [
	path("create/", PostCreateAPIView.as_view(), name="create-post"),
	path("posts/<str:username>/", UserIDPostsListAPIView.as_view(), name="posts"),
	path("delete/<int:post_id>/", PostDeleteAPIView.as_view(), name="delete-post"),
	path("like/", LikeCreateAPIView.as_view(), name="like-post"),
	path("dislike/<int:post_id>/", LikeDeleteAPIView.as_view(), name="dislike-post"),
	path("likeList/<int:post_id>/", LikeIDListAPIView.as_view(), name="likeList"),
	path('likedPosts/', LikeListCurrentUserAPIView.as_view(), name='likedPosts'),
	path("comment/", CommentCreateAPIView.as_view(), name="comment-post"),
	path("commentList/<int:post_id>/", CommentListOfPostPIView.as_view(), name="commentList"),
	path("uncomment/<int:pk>/", CommentDeleteAPIView.as_view(), name="uncomment-post"),
	path('feed/', FeedAPIView.as_view(), name='feed'),
	path('search/', SearchPostAPIView.as_view(), name='search')
]