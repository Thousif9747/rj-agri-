from rest_framework import serializers
from .models import Category, Product, ProductReview, Offer
from apps.commerce.utils import get_best_offer
from apps.orders.models import OrderItem


class CategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = '__all__'
        extra_kwargs = { 'image': { 'write_only': True } }

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return ''


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    image_url = serializers.SerializerMethodField()
    offer_info = serializers.SerializerMethodField()
    average_rating = serializers.DecimalField(max_digits=3, decimal_places=1, read_only=True, allow_null=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'category',
            'category_name',
            'name',
            'slug',
            'description',
            'base_price',
            'stock',
            'image',
            'image_url',
            'unit_label',
            'is_available',
            'is_active',
            'is_featured',
            'created_at',
            'updated_at',
            'offer_info',
            'average_rating',
            'review_count',
        ]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return ''

    def get_offer_info(self, obj):
        offer, discount = get_best_offer(obj)
        if not offer:
            return None
        return {
            'name': offer.name,
            'badge_label': offer.badge_label,
            'discount_type': offer.discount_type,
            'discount_value': str(offer.discount_value),
            'discounted_price': round(float(obj.base_price) - discount, 2),
        }


class ProductReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_avatar = serializers.SerializerMethodField()
    is_verified_purchase = serializers.SerializerMethodField()

    class Meta:
        model = ProductReview
        fields = [
            'id', 'product', 'user', 'rating', 'title', 'content',
            'is_approved', 'is_verified_purchase', 'created_at',
            'updated_at', 'user_name', 'user_avatar',
        ]
        read_only_fields = ['user', 'is_approved', 'created_at', 'updated_at']

    def get_user_name(self, obj):
        try:
            return obj.user.profile.full_name or obj.user.email
        except Exception:
            return obj.user.email

    def get_user_avatar(self, obj):
        try:
            if obj.user.profile.avatar:
                request = self.context.get('request')
                url = obj.user.profile.avatar.url
                return request.build_absolute_uri(url) if request else url
        except Exception:
            pass
        return None

    def get_is_verified_purchase(self, obj):
        return OrderItem.objects.filter(
            product_id=obj.product_id,
            order__user=obj.user,
            order__current_status='DELIVERED',
        ).exists()


class OfferSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()
    products = serializers.SerializerMethodField()

    class Meta:
        model = Offer
        fields = '__all__'

    def validate_code(self, value):
        return value if value else None

    def get_product_count(self, obj):
        return len(obj.product_ids) if obj.product_ids else 0

    def get_products(self, obj):
        from .models import Product
        ids = obj.product_ids or []
        if not ids:
            return []
        products = Product.objects.filter(id__in=ids).only('id', 'name', 'slug', 'base_price')
        return [{'id': str(p.id), 'name': p.name, 'slug': p.slug, 'base_price': str(p.base_price)} for p in products]
