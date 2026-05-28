from rest_framework import viewsets, permissions
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from django.db.models import Q
from .models import Category, Product, Offer
from .serializers import CategorySerializer, ProductSerializer, OfferSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        queryset = Product.objects.select_related('category').prefetch_related('images')
        params = self.request.query_params

        if params.get('all') not in {'1', 'true', 'True'}:
            queryset = queryset.filter(is_active=True, is_available=True)

        category = params.get('category')
        if category:
            queryset = queryset.filter(
                Q(category__slug=category) | Q(category__id=category)
            )

        search = params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        featured = params.get('is_featured')
        if featured in {'1', 'true', 'True'}:
            queryset = queryset.filter(is_featured=True)

        available = params.get('is_available')
        if available in {'0', 'false', 'False'}:
            queryset = queryset.filter(is_available=False)
        elif available in {'1', 'true', 'True'}:
            queryset = queryset.filter(is_available=True)

        active = params.get('is_active')
        if active in {'0', 'false', 'False'}:
            queryset = queryset.filter(is_active=False)
        elif active in {'1', 'true', 'True'}:
            queryset = queryset.filter(is_active=True)

        ordering = params.get('ordering')
        allowed_ordering = {
            'created_at',
            '-created_at',
            'base_price',
            '-base_price',
            'name',
            '-name',
            'stock',
            '-stock',
        }
        if ordering in allowed_ordering:
            queryset = queryset.order_by(ordering)

        return queryset


class OfferViewSet(viewsets.ModelViewSet):
    queryset = Offer.objects.filter(is_active=True)
    serializer_class = OfferSerializer
    permission_classes = [permissions.AllowAny]
