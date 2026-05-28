from rest_framework import permissions, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User, UserProfile
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    ProfileSerializer, AdminUserSerializer,
)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        user_serializer = UserSerializer(User.objects.get(id=user.id))
        return Response(user_serializer.data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response({
            'access': serializer.validated_data['access'],
            'refresh': serializer.validated_data['refresh'],
            'user': UserSerializer(serializer.validated_data['user']).data,
        })


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'profile':
            return ProfileSerializer
        if self.request.user.role == 'ADM':
            return AdminUserSerializer
        return UserSerializer

    def get_queryset(self):
        if self.request.user.role == 'ADM':
            qs = User.objects.all()
            role = self.request.query_params.get('role')
            if role:
                qs = qs.filter(role=role)
            email = self.request.query_params.get('email')
            if email:
                qs = qs.filter(email__iexact=email)
            return qs
        return User.objects.filter(id=self.request.user.id)

    def get_profile_or_create(self, user):
        profile, _ = UserProfile.objects.get_or_create(user=user)
        return profile

    @action(detail=False, methods=['get', 'patch'])
    def profile(self, request):
        profile = self.get_profile_or_create(request.user)
        user = request.user
        if request.method == 'GET':
            profile_data = ProfileSerializer(profile).data
            return Response({
                'email': user.email,
                'role': user.role,
                'email_verified': user.email_verified,
                'date_joined': user.date_joined,
                **profile_data,
            })
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        profile_data = ProfileSerializer(profile).data
        return Response({
            'email': user.email,
            'role': user.role,
            'email_verified': user.email_verified,
            'date_joined': user.date_joined,
            **profile_data,
        })

    def destroy(self, request, *args, **kwargs):
        user = self.get_object()
        user.is_active = False
        user.save()
        return Response(status=status.HTTP_204_NO_CONTENT)
