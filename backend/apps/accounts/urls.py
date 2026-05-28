from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', views.UserViewSet.as_view({'get': 'profile', 'patch': 'profile'}), name='user-profile'),
    path('users/', views.UserViewSet.as_view({'get': 'list'}), name='user-list'),
    path('users/<uuid:pk>/', views.UserViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'}), name='user-detail'),
]
