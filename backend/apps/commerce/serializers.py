from rest_framework import serializers
from .models import CartItem, WishlistItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.SlugField(source='product.slug', read_only=True)
    product_price = serializers.DecimalField(source='product.base_price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.URLField(source='product.images.filter(is_primary=True).first().image_url', read_only=True, default='')
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_name', 'product_slug', 'product_price',
                  'product_image', 'quantity', 'line_total', 'created_at']
        read_only_fields = ['user', 'created_at']

    def get_line_total(self, obj):
        return obj.product.base_price * obj.quantity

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
    class Meta:
        model = WishlistItem
        fields = '__all__'
        read_only_fields = ['user']
