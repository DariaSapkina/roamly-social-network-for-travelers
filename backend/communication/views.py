from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import GenericAPIView, ListAPIView, RetrieveAPIView, UpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from .serializers import *

class ChatCreateAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = PrivateChatCreateSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    data = serializer.data
    return Response(data, status = status.HTTP_201_CREATED)

class ChatInfoAPIView(RetrieveAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = ChatInfoSerializer
  queryset = Chat.objects.all()

class ChatListView(APIView):
  permission_classes = [IsAuthenticated]

  def get(self, request):
    user = request.user
    chats = Chat.objects.filter(models.Q(user1=user) | models.Q(user2=user))
    serializer = ChatListSerializer(chats, many=True, context={'request': request})
    return Response(serializer.data)

class MessagePagination(PageNumberPagination):
  page_size = 20
  page_query_param = 'page'

class MessageListAPIView(ListAPIView):
  serializer_class = MessageSerializer
  pagination_class = MessagePagination
  permission_classes = (IsAuthenticated,)

  def get_queryset(self):
    chat_id = self.kwargs['chat_id']
    return Message.objects.filter(chat_id=chat_id).order_by('-send_at')

class NotReadMessagesAPIView(ListAPIView):
  serializer_class = MessageNotReadSerializer
  permission_classes = (IsAuthenticated,)

  def get_queryset(self):
    user = self.request.user
    chats = Chat.objects.filter(models.Q(user1=user) | models.Q(user2=user))
    return Message.objects.filter(chat__in=chats, is_read=False).exclude(sender=user)

class UserNotificationsAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = NotificationSerializer

  def get_queryset(self):
   return Notification.objects.filter(recipient=self.request.user).order_by('-send_at')

class UserNotReadNotificationAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = NotificationSerializer

  def get_queryset(self):
    return Notification.objects.filter(recipient=self.request.user, is_read=False).order_by('-send_at')

class MarkAllNotificationsReadAPIView(UpdateAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = NotificationSerializer

  def update(self, request, *args, **kwargs):
    queryset = Notification.objects.filter(recipient=self.request.user, is_read=False)
    updated_count = queryset.update(is_read=True)
    return Response({'detail': f'{updated_count} уведомлений отмечено как прочитанные'}, status=status.HTTP_200_OK)

