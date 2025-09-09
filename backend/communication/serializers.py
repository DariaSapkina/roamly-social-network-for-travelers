from rest_framework import serializers
from .models import *

class PrivateChatCreateSerializer(serializers.ModelSerializer):
  class Meta:
    model = Chat
    fields = ('user2', 'pk')
    read_only_fields = ('user1', )

  def validate(self, attrs):
    user1 = self.context['request'].user
    user2 = attrs.get('user2')
    if user1 == user2:
      raise serializers.ValidationError("Невозможно создать чат с самим собой")
    if Chat.objects.filter(user1=user1, user2=user2).exists() or \
      Chat.objects.filter(user1=user2, user2=user1).exists():
      raise serializers.ValidationError("Чат между этими пользователями уже существует")
    return attrs
	
  def create(self, validated_data):
    user1 = self.context['request'].user
    user2 = validated_data['user2']
    return Chat.objects.create(user1=user1, user2=user2)

class LastMessageSerializer(serializers.ModelSerializer):
  class Meta:
    model = Message
    fields = ('message_text', 'send_at', 'is_read', 'sender')

class ChatInfoSerializer(serializers.ModelSerializer):
  usernameUser1 = serializers.CharField(source='user1.username', read_only=True)
  avatarUser1 = serializers.CharField(source='user1.userprofile.profile_picture', read_only=True)
  usernameUser2 = serializers.CharField(source='user2.username', read_only=True)
  avatarUser2 = serializers.CharField(source='user2.userprofile.profile_picture', read_only=True)
  class Meta:
    model = Chat
    fields = ('user1', 'usernameUser1', 'avatarUser1', 'user2', 'usernameUser2', 'avatarUser2')

class ChatListSerializer(serializers.ModelSerializer):
  last_message = serializers.SerializerMethodField()
  companion = serializers.SerializerMethodField()

  class Meta:
    model = Chat
    fields = ('pk', 'last_message', 'companion')

  def get_last_message(self, obj):
    message = obj.messages.order_by('-send_at').first()
    return LastMessageSerializer(message).data if message else None

  def get_companion(self, obj):
    user = self.context['request'].user
    companion = obj.user2 if obj.user1 == user else obj.user1
    return {
      'id': companion.id,
      'name': companion.username,
      'avatar': companion.userprofile.profile_picture
    }


class MessageSerializer(serializers.ModelSerializer):
  name = serializers.CharField(source='sender.username', read_only=True)
  class Meta:
    model = Message
    fields = ('pk', 'sender', 'name', 'message_text', 'send_at', 'is_read')

class MessageNotReadSerializer(serializers.ModelSerializer):
  name = serializers.CharField(source='sender.username', read_only=True)
  class Meta:
    model = Message
    fields = ('name',)

class NotificationSerializer(serializers.ModelSerializer):
  post_id = serializers.SerializerMethodField()
  post_img = serializers.SerializerMethodField()
  sender_avatar = serializers.CharField(source='sender.userprofile.profile_picture', read_only=True)

  class Meta:
    model = Notification
    fields = ('pk', 'sender', 'type', 'message_text', 'is_read', 'send_at', 'post', 'post_id', 'post_img', 'sender_avatar')

  def get_post_id(self, obj):
    if obj.post:
      return obj.post.id
    return None

  def get_post_img(self, obj):
    request = self.context.get('request')
    if obj.post:
      return request.build_absolute_uri(obj.post.file_path.url)
    return None
