"""Device-specific guest checkout sessions; never look up customers by phone."""
import uuid
from django.db import transaction
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User
from .serializers import UserSerializer, normalize_indian_phone


class GuestCheckoutThrottle(AnonRateThrottle):
    scope = 'guest_checkout'
    rate = '10/hour'


class GuestDetailsSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=30)

    def validate_phone(self, value):
        phone = normalize_indian_phone(value)
        if not phone:
            raise serializers.ValidationError('Enter a valid 10-digit Indian mobile number.')
        return phone


class GuestCheckoutSessionView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [GuestCheckoutThrottle]

    @transaction.atomic
    def post(self, request):
        details = GuestDetailsSerializer(data=request.data)
        details.is_valid(raise_exception=True)
        # Always a fresh identity. A claimed phone number never grants access
        # to an existing customer's orders or marks that number as verified.
        user = User.objects.create_user(
            email=f'{uuid.uuid4().hex}@guest.rjagrimart.invalid',
            phone=details.validated_data['phone'],
        )
        user.profile.full_name = details.validated_data['full_name']
        user.profile.save(update_fields=['full_name'])
        token = RefreshToken.for_user(user)
        return Response({
            'access': str(token.access_token), 'refresh': str(token),
            'user': UserSerializer(user, context={'request': request}).data,
        }, status=status.HTTP_201_CREATED)
