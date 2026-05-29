from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', views.UserViewSet.as_view({'get': 'profile', 'patch': 'profile'}), name='user-profile'),
    path('addresses/', views.UserViewSet.as_view({'get': 'addresses'}), name='user-addresses'),
    path('addresses/add/', views.UserViewSet.as_view({'post': 'add_address'}), name='user-add-address'),
    path('addresses/update/', views.UserViewSet.as_view({'patch': 'update_address'}), name='user-update-address'),
    path('addresses/delete/', views.UserViewSet.as_view({'delete': 'delete_address'}), name='user-delete-address'),
    path('addresses/set-primary/', views.UserViewSet.as_view({'post': 'set_primary_address'}), name='user-set-primary-address'),
    path('users/', views.UserViewSet.as_view({'get': 'list'}), name='user-list'),
    path('users/<uuid:pk>/', views.UserViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'}), name='user-detail'),
]
