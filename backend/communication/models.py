from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError

class Chat(models.Model):
  user1 = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE, related_name='chat_user1')
  user2 = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE, related_name='chat_user2')

  class Meta:
    unique_together = ('user1', 'user2')

  def __str__(self):
    return f"{self.user1} <-> {self.user2}"

  def clean(self):
    if self.user1 == self.user2:
      raise ValidationError("Нельзя создать чат с самим собой")
    if Chat.objects.filter(user1=self.user1, user2=self.user2).exists() or \
      Chat.objects.filter(user1=self.user2, user2=self.user1).exists():
      raise ValidationError("Чат между этими пользователями уже существует")

  def save(self, *args, **kwargs):
    self.full_clean()
    super().save(*args, **kwargs)

class Message(models.Model):
  chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name='messages')
  sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
  message_text = models.TextField()
  is_read = models.BooleanField(default=False)
  send_at = models.DateTimeField(auto_now_add=True)
  
class Notification(models.Model):
  NOTIFICATION_TYPES = [
    ('like', 'Лайк'),
    ('comment', 'Комментарий'),
    ('follow', 'Подписка'),
  ]
  recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE, related_name='recipient')
  sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sender')
  type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
  message_text = models.TextField()
  is_read = models.BooleanField(default=False)
  send_at = models.DateTimeField()

  post = models.ForeignKey('post.Post', on_delete=models.CASCADE, null=True, blank=True)

  def __str__(self):
    return f"{self.type} от {self.sender.username} -> {self.recipient.username}"
