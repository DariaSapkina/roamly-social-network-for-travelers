from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
  email = models.EmailField(unique=True)
  USERNAME_FIELD = 'email'
  REQUIRED_FIELDS = ['username']

  def __str__(self):
    return f"{self.id} - {self.email}"

class UserProfile(models.Model):
  GENDER_CHOICES = [
    ('M', 'Мужской'),
    ('F', 'Женский'),
  ]
  user = models.OneToOneField(CustomUser, on_delete = models.CASCADE, primary_key = True)
  profile_picture = models.TextField(blank=True, null=True)
  birth_date = models.DateField(blank=True, null=True)
  bio = models.TextField(max_length=360, blank=True, null=True)
  gender = models.CharField(max_length=1, blank=True, null=True, choices=GENDER_CHOICES)

  def __str__(self):
    return self.user.email

class Subscription(models.Model):
  user = models.ForeignKey(CustomUser, on_delete = models.CASCADE, related_name='following')
  following = models.ForeignKey(CustomUser, on_delete = models.CASCADE, related_name='followers')
  followed_at = models.DateTimeField(auto_now_add=True)

  class Meta:
    unique_together = ('user', 'following')

  def __str__(self):
    return f"{self.user.username} подписался на {self.followed_id.username}"
