from rest_framework import serializers
from .models import CartItem, WishlistItem
from .utils import get_best_offer


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.SlugField(source='product.slug', read_only=True)
    product_price = serializers.DecimalField(source='product.base_price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()
    offer_info = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_name', 'product_slug', 'product_price',
                  'product_image', 'quantity', 'line_total', 'offer_info', 'created_at', 'updated_at']
        read_only_fields = ['user', 'created_at']

    def get_product_image(self, obj):
        if obj.product.image:
            request = self.context.get('request')
            url = obj.product.image.url
            return request.build_absolute_uri(url) if request else url
        return ''

    def get_line_total(self, obj):
        _, discount = get_best_offer(obj.product)
        unit_price = float(obj.product.base_price) - discount
        if unit_price < 0:
            unit_price = 0
        return round(unit_price * obj.quantity, 2)

    def get_offer_info(self, obj):
        offer, discount = get_best_offer(obj.product)
        if not offer:
            return None
        return {
            'name': offer.name,
            'badge_label': offer.badge_label,
            'discount_type': offer.discount_type,
            'discount_value': str(offer.discount_value),
            'savings_per_unit': round(discount, 2),
        }

    def validate(self, attrs):
        request = self.context.get('request')
        if request and request.method == 'POST':
            product = attrs.get('product')
            user = request.user
            existing = CartItem.objects.filter(user=user, product=product).first()
            if existing:
                existing.quantity += attrs.get('quantity', 1)
                existing.save()
                raise serializers.ValidationError('__QTY_UPDATED__')
        return attrs


class WishlistItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.SlugField(source='product.slug', read_only=True)
    product_price = serializers.DecimalField(source='product.base_price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.SerializerMethodField()
    offer_info = serializers.SerializerMethodField()

    class Meta:
        model = WishlistItem
        fields = ['id', 'product', 'product_name', 'product_slug', 'product_price',
                  'product_image', 'offer_info', 'created_at', 'updated_at']
        read_only_fields = ['user', 'created_at', 'updated_at']

    def get_product_image(self, obj):
        if obj.product.image:
            request = self.context.get('request')
            url = obj.product.image.url
            return request.build_absolute_uri(url) if request else url
        return ''

    def get_offer_info(self, obj):
        from .utils import get_best_offer
        offer, discount = get_best_offer(obj.product)
        if not offer:
            return None
        return {
            'name': offer.name,
            'badge_label': offer.badge_label,
            'discount_type': offer.discount_type,
            'discount_value': str(offer.discount_value),
            'discounted_price': round(float(obj.product.base_price) - discount, 2),
        }
