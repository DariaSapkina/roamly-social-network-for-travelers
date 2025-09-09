from rest_framework import serializers
from .models import Post, Like, Comment, Location
from PIL import Image

class PostSerializer(serializers.ModelSerializer):
  location_name = serializers.CharField(source='location.name', read_only=True)
  location_lat = serializers.CharField(source='location.latitude', read_only=True)
  location_lon = serializers.CharField(source='location.longitude', read_only=True)

  class Meta:
    model = Post
    fields = ('pk', 'user', 'post_text', 'file_path', 'created_at', 'location_name', 'location_lat', 'location_lon')

class PostCreateSerializer(serializers.ModelSerializer):
  location_name = serializers.CharField(required=False)
  location_lat = serializers.CharField(required=False)
  location_lon = serializers.CharField(required=False)

  class Meta:
    model = Post
    fields = ('post_text', 'file_path', 'location_name', 'location_lat', 'location_lon')

  def validate_file_path(self, value):
    try:
      img = Image.open(value)
      img.verify()
    except Exception:
      raise serializers.ValidationError("Загрузите корректное изображение")
    return value

  def create(self, validated_data):
    location_name = validated_data.pop('location_name', None)
    location_lat = validated_data.pop('location_lat', None)
    location_lon = validated_data.pop('location_lon', None)
    request = self.context.get('request')
    user = request.user
    post = Post.objects.create(user=user, **validated_data)
    if location_name:
      loc_obj, created = Location.objects.get_or_create(
        name=location_name,
        latitude=location_lat,
        longitude=location_lon,
      )
      post.location = loc_obj
      post.save()
    return post
  
class FeedSerializer(serializers.ModelSerializer):
  location_name = serializers.CharField(source='location.name', read_only=True)
  location_lat = serializers.CharField(source='location.latitude', read_only=True)
  location_lon = serializers.CharField(source='location.longitude', read_only=True)
  source = serializers.IntegerField(read_only=True)
  like_count = serializers.IntegerField(read_only=True)
  username = serializers.CharField(source='user.username', read_only=True)
  profile_picture = serializers.CharField(source='user.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Post
    fields = ('pk', 'user', 'post_text', 'file_path', 'created_at', 'location_name', 'location_lat', 'location_lon', 'source', 'like_count', 'username', 'profile_picture')

class LikeSerializer(serializers.ModelSerializer):
  username = serializers.CharField(source='user.username', read_only=True)
  profile_picture = serializers.CharField(source='user.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Like
    fields = ('username', 'profile_picture', 'post')

class LikeListCurrentUserSerializer(serializers.ModelSerializer):
  class Meta:
    model = Like
    fields = ('post', )

class LikeCreateSerializer(serializers.ModelSerializer):
  class Meta:
    model = Like
    fields = ('user', 'post')

    validators = [
      serializers.UniqueTogetherValidator(
        queryset=Like.objects.all(),
        fields=['user', 'post'],
        message='Вы уже лайкнули этот пост.'
      )
    ]

  def create(self, validated_data):
    return Like.objects.create(**validated_data)

class CommentSerializer(serializers.ModelSerializer):
  username = serializers.CharField(source='user.username', read_only=True)
  profile_picture = serializers.CharField(source='user.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Comment
    fields = ('pk', 'username', 'profile_picture', 'commented_at', 'comment')

class CommentCreateSerializer(serializers.ModelSerializer):
  class Meta:
    model = Comment
    fields = ('pk', 'post', 'comment', 'commented_at')

  def create(self, validated_data):
    return Comment.objects.create(**validated_data)
