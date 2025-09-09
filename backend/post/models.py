from django.db import models
from django.conf import settings

class Location(models.Model):
  name = models.TextField()
  latitude = models.CharField()
  longitude = models.CharField()

  class Meta:
    unique_together = ('name', 'latitude', 'longitude')

  def __str__(self):
    return self.name

class Post(models.Model):
  user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE)
  post_text = models.TextField()
  file_path = models.ImageField(upload_to='posts/')
  created_at = models.DateTimeField(auto_now_add=True)
  location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True)

  def __str__(self):
    return f"Пост от {self.user.username} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"

class Like (models.Model):
  user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE)
  post = models.ForeignKey(Post, on_delete = models.CASCADE, related_name='likes')
  liked_at = models.DateTimeField(auto_now_add=True)

  class Meta:
    unique_together = ('user', 'post')

  def __str__(self):
    return f"Лайк от {self.user.username} на пост {self.post.pk} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"

class Comment(models.Model):
  user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete = models.CASCADE)
  post = models.ForeignKey(Post, on_delete = models.CASCADE, related_name='comments')
  comment = models.TextField()
  commented_at = models.DateTimeField(auto_now_add=True)

  def __str__(self):
    return f"Комментарий от {self.user.username} на пост {self.post.pk} '{self.comment}' ({self.created_at.strftime('%Y-%m-%d %H:%M')})"
