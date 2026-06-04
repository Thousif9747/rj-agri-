from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('categories', views.CategoryViewSet)
router.register('products', views.ProductViewSet)
router.register('offers', views.OfferViewSet)
router.register('reviews', views.ProductReviewViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
