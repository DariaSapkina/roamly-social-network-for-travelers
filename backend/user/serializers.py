from rest_framework import serializers
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import date
from .models import CustomUser, UserProfile, Subscription

class UserSerializer(serializers.ModelSerializer):
  class Meta:
    model = CustomUser
    fields = ("pk", "username", "email")

class UserRegistrationSerializer(serializers.ModelSerializer):
  password = serializers.CharField(write_only=True)
  checkPassword = serializers.CharField(write_only=True)

  class Meta:
    model = CustomUser
    fields = ("pk", "username", "email", "password", "checkPassword")

  def validate(self, attrs):
    if attrs['password'] != attrs['checkPassword']:
      raise serializers.ValidationError("Пароли не совпадают")
    password = attrs.get("password", "")
    if len(password) < 8:
      raise serializers.ValidationError(
        "Пароль должен содержать как минимум 8 символов")
    if not any(char.isupper() for char in password):
      raise serializers.ValidationError(
        "Пароль должен содержать хотя бы одну заглавную букву"
      )
    return attrs

  def create(self, validated_data):
    validated_data.pop("checkPassword")
    return CustomUser.objects.create_user(**validated_data)

class UserLoginSerializer(serializers.Serializer):
  email = serializers.CharField()
  password = serializers.CharField(write_only=True)

  def validate(self, data):
    user = authenticate(**data)
    if user and user.is_active:
      return user
    raise serializers.ValidationError("Неверные почта или пароль")

class UserProfileSerializer(serializers.ModelSerializer):
  username = serializers.CharField(source='user.username', read_only=True)

  class Meta:
    model = UserProfile
    fields = ("pk", "username", "profile_picture", "birth_date", "bio", "gender")

class UserProfileUpdateSerializer(serializers.ModelSerializer):
  class Meta:
    model = UserProfile
    fields = ("profile_picture", "birth_date", "bio", "gender")

  def validate(self, attrs):
    birth_date = attrs.get("birth_date", "")
    if birth_date < date(1900, 1, 1) or birth_date >= timezone.now().date():
      raise serializers.ValidationError("Выбрана не верная дата рождения")
    return attrs

  def update(self, instance, validated_data):
    profile_picture = validated_data.get("profile_picture", None)
    birth_date = validated_data.get("birth_date", None)
    bio = validated_data.get("bio", None)
    gender = validated_data.get("gender", None)
    if profile_picture:
      instance.profile_picture = profile_picture
    if birth_date:
      instance.birth_date = birth_date
    if bio:
      instance.bio = bio
    if gender:
      instance.gender = gender
    instance.save()
    return instance
  
class SubscriptionSerializer(serializers.ModelSerializer):
  name = serializers.CharField(source='following.username', read_only=True)
  user = serializers.CharField(source='following.id', read_only=True)
  profilePicture = serializers.CharField(source='following.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Subscription
    fields = ('pk', 'user', 'name', 'profilePicture')

class FollowerSerializer(serializers.ModelSerializer):
  name = serializers.CharField(source='user.username', read_only=True)
  user = serializers.CharField(source='user.id', read_only=True)
  profilePicture = serializers.CharField(source='user.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Subscription
    fields = ('pk', 'user', 'name', 'profilePicture')

class SubscriptionCreateSerializer(serializers.ModelSerializer):
  class Meta:
    model = Subscription
    fields = ('following', 'user')
    read_only_fields = ('user',)

    def validate(self, attrs):
      user = self.context['request'].user
      following = attrs['following']
      if Subscription.objects.filter(user=user, following=following).exists():
        raise serializers.ValidationError("Вы уже подписаны.")
      return attrs

  def create(self, validated_data):
    validated_data['user'] = self.context['request'].user
    return Subscription.objects.create(**validated_data)
