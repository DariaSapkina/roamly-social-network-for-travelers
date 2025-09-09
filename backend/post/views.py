from rest_framework.generics import GenericAPIView, ListAPIView, DestroyAPIView
from rest_framework.permissions import IsAuthenticated
from .serializers import *
from rest_framework import status
from rest_framework.response import Response
from rest_framework.exceptions import NotFound
from django.db.models import Count, Case, When, Value, IntegerField, F, ExpressionWrapper, FloatField, Func
from rest_framework.pagination import PageNumberPagination
from user.models import Subscription
from django.utils.timezone import now
from datetime import timedelta

class PostCreateAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = PostCreateSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    data = serializer.data
    return Response(data, status = status.HTTP_201_CREATED)

class UserIDPostsListAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = PostSerializer

  def get_queryset(self):
    username = self.kwargs.get('username')
    return Post.objects.filter(user__username=username).order_by('-created_at')

class PostDeleteAPIView(DestroyAPIView):
  permission_classes = (IsAuthenticated,)
  queryset = Post.objects.all()

  def get_object(self):
    user = self.request.user
    post_id = self.kwargs['post_id']
    post = Post.objects.filter(user=user, id=post_id).first()
    if post is None:
      raise NotFound(detail="Пост не найден")
    return post
  
class LikeCreateAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = LikeCreateSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(user=request.user)
    data = serializer.data
    return Response(data, status = status.HTTP_201_CREATED)

class LikeDeleteAPIView(DestroyAPIView):
  permission_classes = (IsAuthenticated,)
  queryset = Like.objects.all()

  def get_object(self):
    user = self.request.user
    post_id = self.kwargs['post_id']
    like = Like.objects.filter(user=user, post_id=post_id).first()
    if like is None:
      raise NotFound(detail="Лайк не найден.")
    return like
	
class LikeIDListAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = LikeSerializer

  def get_queryset(self):
    id = self.kwargs['post_id']
    return Like.objects.filter(post_id=id)

class LikeListCurrentUserAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = LikeListCurrentUserSerializer

  def get_queryset(self):
    return Like.objects.filter(user=self.request.user).order_by('-liked_at')
  
class CommentCreateAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = CommentCreateSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(user=self.request.user)
    data = serializer.data
    return Response(data, status = status.HTTP_201_CREATED)

class CommentListOfPostPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = CommentSerializer

  def get_queryset(self):
    id = self.kwargs['post_id']
    return Comment.objects.filter(post_id=id).order_by('-commented_at')
	
class CommentDeleteAPIView(DestroyAPIView):
  permission_classes = (IsAuthenticated,)
  queryset = Comment.objects.all()

  def get_object(self):
    comment = super().get_object()
    user = self.request.user
    if comment.user == user or comment.post.user == user:
      return comment
    raise PermissionDenied("Вы не можете удалить этот комментарий.")
  
class FeedPagination(PageNumberPagination):
  page_size = 5
  page_query_param = 'page'

class ExtractEpoch(Func):
    function = 'EXTRACT'
    template = "%(function)s(EPOCH FROM %(expressions)s)"
    output_field = FloatField()

class FeedAPIView(ListAPIView):
  serializer_class = FeedSerializer
  pagination_class = FeedPagination
  permission_classes = (IsAuthenticated,)

  def get_queryset(self):
    like_weight = float(self.request.query_params.get('like_weight', 0.3))
    comment_weight = float(self.request.query_params.get('comment_weight', 0.5))
    follow_weight = float(self.request.query_params.get('follow_weight', 10))
    age_weight = float(self.request.query_params.get('age_weight', 0.6))
    user = self.request.user
    following_ids = Subscription.objects.filter(user=user).values_list('following__id', flat=True)
    age_expr = ExpressionWrapper(
      ExtractEpoch(now() - F('created_at')) / 86400.0,
      output_field=FloatField()
    )
    posts = Post.objects.annotate(
      like_count=Count('likes'),
      comment_count=Count('comments'),
      is_followed=Case(
        When(user__id__in=following_ids, then=Value(1)),
        default=Value(0),
        output_field=IntegerField()
      ),
      age_days=age_expr
    ).annotate(
      priority=ExpressionWrapper(
        like_weight*F('like_count') +
        comment_weight*F('comment_count') +
        follow_weight*F('is_followed') +
        age_weight/(1+F('age_days')),
        output_field=FloatField()
      )
    ).order_by('-priority')
    return posts
  
class SearchPostAPIView(ListAPIView):
  serializer_class = FeedSerializer
  pagination_class = FeedPagination
  permission_classes = (IsAuthenticated,)

  def get_queryset(self):
    name = self.request.query_params.get('name')
    lat = self.request.query_params.get('lat')
    lon = self.request.query_params.get('lon')
    location = Location.objects.get(name=name, latitude=lat, longitude=lon)
    return Post.objects.filter(location=location)
