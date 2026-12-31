from rest_framework import permissions, viewsets
from django.utils import timezone
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Announcement, FestivalTheme
from .serializers import AnnouncementSerializer, FestivalThemeSerializer

class IsAdminRole(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user.is_authenticated and request.user.role == 'ADM')

class AnnouncementAdminViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminRole]

class ActiveAnnouncementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Announcement.objects.filter(is_active=True)
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class FestivalThemeAdminViewSet(viewsets.ModelViewSet):
    queryset = FestivalTheme.objects.all()
    serializer_class = FestivalThemeSerializer
    permission_classes = [IsAdminRole]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None


class ActiveFestivalThemeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = FestivalThemeSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        now = timezone.now()
        return FestivalTheme.objects.filter(is_active=True, starts_at__lte=now, ends_at__gte=now).order_by('-priority', '-starts_at')[:1]
