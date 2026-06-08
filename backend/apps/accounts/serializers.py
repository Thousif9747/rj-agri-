from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, UserProfile, DeviceToken, EmailOTP


USER_PROFILE_FIELDS = {field.name for field in UserProfile._meta.get_fields()}
USER_PROFILE_HAS_AVATAR = 'avatar' in USER_PROFILE_FIELDS


def validate_address(value):
    if not isinstance(value, dict):
        raise serializers.ValidationError('Address must be an object.')
    required = ['address_line1', 'city', 'state', 'postal_code']
    for field in required:
        if not value.get(field):
            raise serializers.ValidationError(f'{field} is required.')
    return value


class AddressSerializer(serializers.Serializer):
    id = serializers.UUIDField(read_only=True)
    address = serializers.CharField(max_length=255)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100, default='India')
    is_primary = serializers.BooleanField(default=False)

    def validate(self, attrs):
        if not attrs.get('country'):
            attrs['country'] = 'India'
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = ['full_name', 'phone', 'gender', 'date_of_birth', 'avatar_url', 'addresses'] + (['avatar'] if USER_PROFILE_HAS_AVATAR else [])
        extra_kwargs = {'avatar': {'write_only': True}} if USER_PROFILE_HAS_AVATAR else {}

    def get_avatar_url(self, obj):
        avatar = getattr(obj, 'avatar', None)
        if avatar:
            request = self.context.get('request')
            url = avatar.url
            return request.build_absolute_uri(url) if request else url
        return ''


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'email', 'role', 'is_active', 'email_verified', 'date_joined', 'profile']
        read_only_fields = ['id', 'role', 'is_active', 'email_verified', 'date_joined']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)
    full_name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'confirm_password', 'full_name', 'phone']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        phone = validated_data.pop('phone', '')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.full_name = full_name
        profile.phone = phone
        profile.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if not(email and password):
            raise serializers.ValidationError('Both email and password are required.')

        try:
            user_obj = User.objects.get(email=email)
            if not user_obj.is_active:
                raise serializers.ValidationError('Account is inactive.')
        except User.DoesNotExist:
            pass

        user = authenticate(request=self.context.get('request'), email=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email or password.')

        refresh = RefreshToken.for_user(user)
        attrs['refresh'] = str(refresh)
        attrs['access'] = str(refresh.access_token)
        attrs['user'] = user
        return attrs


class ProfileSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = ['full_name', 'phone', 'gender', 'date_of_birth', 'avatar_url', 'addresses'] + (['avatar'] if USER_PROFILE_HAS_AVATAR else [])
        extra_kwargs = {'avatar': {'write_only': True}} if USER_PROFILE_HAS_AVATAR else {}

    def get_avatar_url(self, obj):
        avatar = getattr(obj, 'avatar', None)
        if avatar:
            request = self.context.get('request')
            url = avatar.url
            return request.build_absolute_uri(url) if request else url
        return ''


class AdminUserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'email', 'role', 'is_active', 'is_staff',
                  'email_verified', 'date_joined', 'updated_at', 'profile']
        read_only_fields = ['id', 'date_joined', 'updated_at']


class CreateUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    full_name = serializers.CharField(max_length=255)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'full_name', 'phone', 'role', 'is_active']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value

    def create(self, validated_data):
        full_name = validated_data.pop('full_name', '')
        phone = validated_data.pop('phone', '')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.full_name = full_name
        profile.phone = phone
        profile.save()
        return user


class DeviceTokenSerializer(serializers.ModelSerializer):
    """Serialize device token registration/update."""

    class Meta:
        model = DeviceToken
        fields = ['token', 'device_type']

    def validate_token(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError('Token is required.')
        return value.strip()

    def create(self, validated_data):
        token = validated_data['token']
        user = self.context['request'].user
        device_type = validated_data.get('device_type', '')

        # Upsert: update existing token or create new one
        obj, created = DeviceToken.objects.update_or_create(
            token=token,
            defaults={
                'user': user,
                'device_type': device_type,
            },
        )
        return obj


class FcmTokenRemoveSerializer(serializers.Serializer):
    """Serialize FCM token removal on logout."""
    token = serializers.CharField(required=False, allow_blank=True)


class SendOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    purpose = serializers.ChoiceField(choices=['verify_email', 'reset_password', 'change_password'])

    def validate_email(self, value):
        purpose = self.initial_data.get('purpose')
        # For forgot/reset password, the email must exist
        if purpose in ('reset_password', 'change_password'):
            if not User.objects.filter(email__iexact=value).exists():
                raise serializers.ValidationError('No account found with this email address.')
        # For verify_email during registration, user doesn't exist yet — skip check
        return value


class VerifyOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    purpose = serializers.ChoiceField(choices=['verify_email', 'reset_password', 'change_password'])

    def validate(self, attrs):
        otp_obj = EmailOTP.objects.filter(
            email=attrs['email'],
            otp=attrs['otp'],
            purpose=attrs['purpose'],
            is_used=False,
        ).first()
        
        if not otp_obj:
            raise serializers.ValidationError('Invalid or expired OTP.')
        if not otp_obj.is_valid():
            otp_obj.is_used = True
            otp_obj.save(update_fields=['is_used'])
            raise serializers.ValidationError('OTP has expired. Please request a new one.')
        
        attrs['otp_obj'] = otp_obj
        return attrs


class SetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        
        otp_obj = EmailOTP.objects.filter(
            email=attrs['email'],
            otp=attrs['otp'],
            purpose__in=['reset_password', 'change_password'],
            is_used=False,
        ).first()
        
        if not otp_obj:
            raise serializers.ValidationError('Invalid or expired OTP. Please verify your OTP first.')
        if not otp_obj.is_valid():
            otp_obj.is_used = True
            otp_obj.save(update_fields=['is_used'])
            raise serializers.ValidationError('OTP has expired. Please request a new one.')
        
        attrs['otp_obj'] = otp_obj
        return attrs
