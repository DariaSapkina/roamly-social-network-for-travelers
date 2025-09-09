from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import *
from post.models import Like, Comment
from user.models import Subscription

@receiver(post_save, sender=Message)
def notify_user_on_new_message(sender, instance, created, **kwargs):
  if created:
    channel_layer = get_channel_layer()
    sender_user = instance.sender
    chat = instance.chat
    if chat.user1 == sender_user:
      receiver_user = chat.user2
    else: 
      receiver_user = chat.user1
    async_to_sync(channel_layer.group_send)(
      f"notify_mess_{receiver_user.id}",
      {
        "type": "send_notification",
        "message": {
          'notify_mess': f"Новое сообщение от {sender_user.username}",
          'senderName' : sender_user.username
        },
      }
    )
    
@receiver(post_save, sender=Like)
def create_like_notification(sender, instance, created, **kwargs):
  if created and instance.post.user != instance.user:
    Notification.objects.create(
      recipient=instance.post.user,
      sender=instance.user,
      type='like',
      message_text=f"{instance.user.username} понравился ваш пост",
      send_at = instance.liked_at,
      post=instance.post
    )
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
      f"notify_all_{instance.post.user.id}",
      {
        "type": "send_notification",
        "message": f"{instance.user.username} понравился ваш пост",
      }
    )

@receiver(post_save, sender=Comment)
def create_comment_notification(sender, instance, created, **kwargs):
  if created and instance.post.user != instance.user:
    Notification.objects.create(
      recipient=instance.post.user,
      sender=instance.user,
      type='comment',
      message_text=f"{instance.user.username} прокоментировал ваш пост: {instance.comment}",
      send_at = instance.commented_at,
      post=instance.post
    )
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
      f"notify_all_{instance.post.user.id}",
      {
        "type": "send_notification",
        "message": f"{instance.user.username} прокоментировал ваш пост: {instance.comment}",
      }
    )

@receiver(post_save, sender=Subscription)
def create_follow_notification(sender, instance, created, **kwargs):
  if created and instance.following != instance.user:
    Notification.objects.create(
      recipient=instance.following,
      sender=instance.user,
      message_text=f"{instance.user.username} подписался на вас",
      send_at = instance.followed_at,
      type='follow'
    )
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
      f"notify_all_{instance.following.id}",
      {
        "type": "send_notification",
        "message": f"{instance.user.username} подписался на вас",
      }
    )

@receiver(post_delete, sender=Like)
def delete_notification_on_like_remove(sender, instance, **kwargs):
  Notification.objects.filter(
    sender=instance.user,
    post=instance.post,
    type="like"
  ).delete()

@receiver(post_delete, sender=Comment)
def delete_notification_on_comment_remove(sender, instance, **kwargs):
  Notification.objects.filter(
    sender=instance.user,
    post=instance.post,
    message_text=f"{instance.user.username} прокоментировал ваш пост: {instance.comment}",
    send_at = instance.commented_at,
    type="comment"
  ).delete()

@receiver(post_delete, sender=Subscription)
def delete_notification_on_unsubscribe(sender, instance, **kwargs):
  Notification.objects.filter(
    sender=instance.user,
    recipient=instance.following,
    type="follow"
  ).delete()