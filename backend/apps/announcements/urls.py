from django.urls import path
from .views import AnnouncementAdminViewSet, ActiveAnnouncementViewSet, FestivalThemeAdminViewSet, ActiveFestivalThemeViewSet

urlpatterns = [
    path('themes/active/', ActiveFestivalThemeViewSet.as_view({'get': 'list'})),
    path('themes/admin/', FestivalThemeAdminViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('themes/admin/<int:pk>/', FestivalThemeAdminViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'})),
    path('active/', ActiveAnnouncementViewSet.as_view({'get': 'list'})),
    path('admin/', AnnouncementAdminViewSet.as_view({'get': 'list', 'post': 'create'})),
    path('admin/<int:pk>/', AnnouncementAdminViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'})),
]
