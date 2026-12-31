from rest_framework import serializers
from .models import Announcement, FestivalTheme

class AnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Announcement
        fields = '__all__'


class FestivalThemeSerializer(serializers.ModelSerializer):
    artwork_url = serializers.SerializerMethodField()

    class Meta:
        model = FestivalTheme
        fields = '__all__'

    def get_artwork_url(self, obj):
        if not obj.artwork:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.artwork.url) if request else obj.artwork.url

    def validate(self, attrs):
        start = attrs.get('starts_at', getattr(self.instance, 'starts_at', None))
        end = attrs.get('ends_at', getattr(self.instance, 'ends_at', None))
        if start and end and end <= start:
            raise serializers.ValidationError({'ends_at': 'End must be after start.'})
        return attrs

    def validate_primary_color(self, value):
        return self._validate_color(value)

    def validate_accent_color(self, value):
        return self._validate_color(value)

    def validate_background_color(self, value):
        return self._validate_color(value)

    @staticmethod
    def _validate_color(value):
        import re
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', value):
            raise serializers.ValidationError('Use a six-digit hex color.')
        return value
