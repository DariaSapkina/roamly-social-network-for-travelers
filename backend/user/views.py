from rest_framework.generics import GenericAPIView, RetrieveAPIView, UpdateAPIView, DestroyAPIView, ListAPIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import NotFound
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from .serializers import *

class CustomUserRegistrationAPIView(GenericAPIView):
  permission_classes = (AllowAny,)
  serializer_class = UserRegistrationSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token = RefreshToken.for_user(user)
    data = serializer.data
    data["tokens"] = {"refresh":str(token), "access": str(token.access_token)}
    return Response(data, status = status.HTTP_201_CREATED)

class UserLoginAPIView(GenericAPIView):
  permission_classes = (AllowAny,)
  serializer_class = UserLoginSerializer

  def post(self, request, *args, **kwargs):
    serializer = self.get_serializer(data= request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data
    serializer = UserSerializer(user)
    token = RefreshToken.for_user(user)
    data = serializer.data
    data["tokens"] = {"refresh":str(token), "access": str(token.access_token)}
    return Response(data, status=status.HTTP_200_OK)

class UserLogoutAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)

  def post(self, request, *args, **kwargs):
    try:
      refresh_token = request.data["refresh"]
      token = RefreshToken(refresh_token)
      token.blacklist()
      return Response(status=status.HTTP_205_RESET_CONTENT)
    except Exception as e:
      return Response(status= status.HTTP_400_BAD_REQUEST)

class CustomUserInfoAPIView(RetrieveAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = UserSerializer

  def get_object(self):
    return self.request.user

class UserProfileUpdateAPIView(UpdateAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = UserProfileUpdateSerializer

  def get_object(self, user):
    try:
      return UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
      return UserProfile.objects.create(user=user)

  def patch(self, request, *args, **kwargs):
    user = request.user
    user_profile = self.get_object(user)
    serializer = UserProfileUpdateSerializer(user_profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_200_OK)

class UserProfileDetailAPIView(RetrieveAPIView):
  queryset = UserProfile.objects.all()
  serializer_class = UserProfileSerializer
  lookup_field = 'user__username'
  
class SubscriptionCreateAPIView(GenericAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = SubscriptionCreateSerializer

  def post(self, request):
    serializer = self.get_serializer(data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    data = serializer.data
    return Response(data, status = status.HTTP_201_CREATED)
	
class SubscriptionDeleteAPIView(DestroyAPIView):
  permission_classes = (IsAuthenticated,)
  queryset = Subscription.objects.all()

  def get_object(self):
    user = self.request.user
    following_id = self.kwargs['following']
    subs = Subscription.objects.filter(user=user, following_id=following_id).first()
    if subs is None:
      raise NotFound(detail="Лайк не найден.")
    return subs

class UserSubscriptionsAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = SubscriptionSerializer

  def get_queryset(self):
    user = self.kwargs.get('user_username')
    return Subscription.objects.filter(user__username=user)

class UserFollowersAPIView(ListAPIView):
  permission_classes = (IsAuthenticated,)
  serializer_class = FollowerSerializer

  def get_queryset(self):
    user = self.kwargs.get('user_username')
    return Subscription.objects.filter(following__username=user)  

class SubscriptionCountByIdAPIView(APIView):
  permission_classes = (IsAuthenticated,)

  def get(self, request, user_id=None):
    user_model = get_user_model()
    try:
       user = user_model.objects.get(pk=user_id)
    except user_model.DoesNotExist:
       return Response({"detail": "Пользователь не найден."}, status=404)

    followers_count = Subscription.objects.filter(following=user).count()
    subscriptions_count = Subscription.objects.filter(user=user).count()

    return Response({
       "followers_count": followers_count,
       "subscriptions_count": subscriptions_count
    })
  
class UserWithNameAPIView(ListAPIView):
  permission_classes = [IsAuthenticated]
  serializer_class = UserProfileSerializer

  def get_queryset(self):
    query = self.request.query_params.get('q', '').strip()
    if query:
      return UserProfile.objects.filter(user__username__icontains=query)
    return UserProfile.objects.none()
