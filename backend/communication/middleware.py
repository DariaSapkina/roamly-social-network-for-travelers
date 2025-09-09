import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "roamly.settings")
django.setup()

from urllib.parse import parse_qs
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.db import close_old_connections
from django.contrib.auth import get_user_model
from channels.db import database_sync_to_async

@database_sync_to_async
def getUser(user_id):
  return get_user_model().objects.get(pk=user_id)

class JWTAuthMiddleware(BaseMiddleware):
  async def __call__(self, scope, receive, send):
    query_string = scope.get("query_string", b"").decode()
    query_params = parse_qs(query_string)
    token = query_params.get("token")
    if token:
      try:
        validated_token = JWTAuthentication().get_validated_token(token[0])
        user_id = int(validated_token['user_id'])
        user = await getUser(user_id)
        scope["user"] = user
      except Exception:
        scope["user"] = AnonymousUser()
    else:
      scope["user"] = AnonymousUser()
    close_old_connections()
    return await super().__call__(scope, receive, send)
  
def JWTAuthMiddlewareStack(inner):
  return JWTAuthMiddleware(inner)