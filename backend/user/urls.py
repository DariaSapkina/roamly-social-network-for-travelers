from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import *

urlpatterns = [
  path("register/", CustomUserRegistrationAPIView.as_view(), name="register-user"),
  path("login/", UserLoginAPIView.as_view(), name="login-user"),
  path("logout/", UserLogoutAPIView.as_view(), name="logout-user"),
  path("user/", CustomUserInfoAPIView.as_view(), name="user-info"),
  path("userProfile/<str:user__username>/", UserProfileDetailAPIView.as_view(), name="userProfile-info"),
  path("update/", UserProfileUpdateAPIView.as_view(), name="update-userProfile"),
	path("subscribe/", SubscriptionCreateAPIView.as_view(), name="subscribe-user"),
	path("unsubscribe/<int:following>/", SubscriptionDeleteAPIView.as_view(), name="unsubscribe-user"),
	path('subscriptions/<str:user_username>/', UserSubscriptionsAPIView.as_view(), name='user-subscriptions'),
	path('followers/<str:user_username>/', UserFollowersAPIView.as_view(), name='user-followers'),
	path('subscriptionsCount/<int:user_id>/', SubscriptionCountByIdAPIView.as_view(), name='subscriptions-count'),
	path('search/', UserWithNameAPIView.as_view(), name="search_user"),
  path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
]