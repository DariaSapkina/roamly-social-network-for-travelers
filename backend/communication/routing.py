from django.urls import  re_path
from .consumers import *

websocket_urlpatterns = [
  re_path(r'ws/chat/(?P<chat_id>\d+)/$', ChatConsumer.as_asgi()),
  re_path(r'ws/notifications/$', NotificationChatConsumer.as_asgi()),
  re_path(r'ws/notificationsAll/$', NotificationConsumer.as_asgi()),
]