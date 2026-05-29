import uuid
from rest_framework import permissions, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User, UserProfile
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    ProfileSerializer, AdminUserSerializer, AddressSerializer,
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
            profile_data = ProfileSerializer(profile, context={'request': request}).data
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

    @action(detail=False, methods=['get'])
    def addresses(self, request):
        profile = self.get_profile_or_create(request.user)
        return Response(profile.addresses)

    @action(detail=False, methods=['post'])
    def add_address(self, request):
        profile = self.get_profile_or_create(request.user)
        serializer = AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        address = serializer.validated_data
        address['id'] = str(uuid.uuid4())
        if not profile.addresses:
            address['is_primary'] = True
        elif address.get('is_primary'):
            for a in profile.addresses:
                a['is_primary'] = False
        profile.addresses.append(address)
        profile.save(update_fields=['addresses'])
        return Response(address, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['patch'])
    def update_address(self, request):
        address_id = request.data.get('id')
        if not address_id:
            return Response({'detail': 'Address id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        profile = self.get_profile_or_create(request.user)
        for i, a in enumerate(profile.addresses):
            if a.get('id') == address_id:
                serializer = AddressSerializer(data={**a, **request.data})
                serializer.is_valid(raise_exception=True)
                updated = serializer.validated_data
                updated['id'] = address_id
                if updated.get('is_primary'):
                    for other in profile.addresses:
                        other['is_primary'] = False
                profile.addresses[i] = updated
                if updated.get('is_primary'):
                    profile.addresses[i]['is_primary'] = True
                profile.save(update_fields=['addresses'])
                return Response(profile.addresses[i])
        return Response({'detail': 'Address not found.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['delete'])
    def delete_address(self, request):
        address_id = request.query_params.get('id') or request.data.get('id')
        if not address_id:
            return Response({'detail': 'Address id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        profile = self.get_profile_or_create(request.user)
        was_primary = False
        new_addrs = []
        for a in profile.addresses:
            if a.get('id') == address_id:
                was_primary = a.get('is_primary', False)
            else:
                new_addrs.append(a)
        if len(new_addrs) == len(profile.addresses):
            return Response({'detail': 'Address not found.'}, status=status.HTTP_404_NOT_FOUND)
        if was_primary and new_addrs:
            new_addrs[0]['is_primary'] = True
        profile.addresses = new_addrs
        profile.save(update_fields=['addresses'])
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['post'])
    def set_primary_address(self, request):
        address_id = request.data.get('id')
        if not address_id:
            return Response({'detail': 'Address id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        profile = self.get_profile_or_create(request.user)
        found = False
        for a in profile.addresses:
            if a.get('id') == address_id:
                a['is_primary'] = True
                found = True
            else:
                a['is_primary'] = False
        if not found:
            return Response({'detail': 'Address not found.'}, status=status.HTTP_404_NOT_FOUND)
        profile.save(update_fields=['addresses'])
        return Response(profile.addresses)

    def destroy(self, request, *args, **kwargs):
        user = self.get_object()
        user.is_active = False
        user.save()
        return Response(status=status.HTTP_204_NO_CONTENT)
