from channels.generic.websocket import AsyncWebsocketConsumer
import os
import django
from channels.db import database_sync_to_async

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'roamly.settings')
django.setup()

from .models import *
import json

class NotificationChatConsumer(AsyncWebsocketConsumer):
  async def connect(self):
    self.user = self.scope['user']
    self.group_name = f"notify_mess_{self.user.id}"
    await self.channel_layer.group_add(
      self.group_name,
      self.channel_name
    )
    await self.accept()

  async def disconnect(self, close_code):
    await self.channel_layer.group_discard(
      self.group_name,
      self.channel_name
    )

  async def send_notification(self, event):
    message = event['message']
    await self.send(text_data=json.dumps({
      'message': message
    }))


class ChatConsumer(AsyncWebsocketConsumer):
  @database_sync_to_async
  def get_chat(self, chat_id):
    return Chat.objects.get(id=chat_id)

  @database_sync_to_async
  def create_message(self, chat, sender, content):
    return Message.objects.create(chat=chat, sender=sender, message_text=content)

  @database_sync_to_async
  def mark_messages_as_read(self, chat, user):
    Message.objects.filter(chat=chat, is_read=False).exclude(sender=user).update(is_read=True)

  async def connect(self):
    self.chat_id = self.scope['url_route']['kwargs']['chat_id']
    self.room_group_name = f"chat_{self.chat_id}"
    self.user = self.scope['user']
    chat = await self.get_chat(self.chat_id)
    if chat.user1_id == self.user.pk or chat.user2_id == self.user.pk:
      await self.mark_messages_as_read(chat, self.user)
      await self.channel_layer.group_add(
        self.room_group_name,
        self.channel_name
      )
      await self.accept()
    else:
      print(f"Пользователь {self.user.pk} не имеет доступа к чату {self.chat_id}")
      await self.close(code=4001)

  async def disconnect(self, close_code):
    chat = await self.get_chat(self.chat_id)
    await self.mark_messages_as_read(chat, self.user)
    await self.channel_layer.group_discard(
      self.room_group_name,
      self.channel_name
    )

  async def receive(self, text_data):
    data = json.loads(text_data)
    content = data.get('message')
    chat = await self.get_chat(self.chat_id)
    await self.mark_messages_as_read(chat, self.user)
    message = await self.create_message(chat, self.user, content)
    await self.channel_layer.group_send(
      self.room_group_name,
      {
        'type': 'chat_message',
        'message': {
          'id': message.id,
          'sender': self.user.id,
          'name': self.user.username,
          'message_text': content,
          'send_at': str(message.send_at),
          'is_read': message.is_read
        }
      }
    )

  async def chat_message(self, event):
    message = event['message']
    await self.send(text_data=json.dumps({
      'message': message
    }))
    
class NotificationConsumer(AsyncWebsocketConsumer):
  async def connect(self):
    self.user = self.scope['user']
    self.group_name = f"notify_all_{self.user.id}"
    await self.channel_layer.group_add(
      self.group_name,
      self.channel_name
    )
    await self.accept()

  async def disconnect(self, close_code):
    await self.channel_layer.group_discard(
      self.group_name,
      self.channel_name
    )

  async def send_notification(self, event):
    message = event['message']
    await self.send(text_data=json.dumps({
      'message': message
    }))