import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application
from communication.middleware import JWTAuthMiddlewareStack
import communication.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'roamly.settings')
django.setup()
application = ProtocolTypeRouter({
  "http": get_asgi_application(),
  "websocket": JWTAuthMiddlewareStack(
    URLRouter(communication.routing.websocket_urlpatterns),
  ),
})
