from django.urls import path
from .views import *

urlpatterns = [
  path('notificationList/', UserNotificationsAPIView.as_view(), name='notification-list'),
  path('notReadNotificationList/', UserNotReadNotificationAPIView.as_view(), name='notRead-notification-list'),
  path('notificationsAllRead/', MarkAllNotificationsReadAPIView.as_view(), name='mark-all-notifications-read'),
  path("chat-create/", ChatCreateAPIView.as_view(), name="chat-create"),
  path("<int:chat_id>/messages/", MessageListAPIView.as_view(), name="chat-messages"),
  path("allChats/", ChatListView.as_view(), name="allChats"),
  path("<int:pk>/", ChatInfoAPIView.as_view(), name="chatInfo"),
  path("notReadMessages/", NotReadMessagesAPIView.as_view(), name="notReadMessages"),
]