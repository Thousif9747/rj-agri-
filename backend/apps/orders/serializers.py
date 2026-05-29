from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = '__all__'


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = '__all__'


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    payment = serializers.SerializerMethodField()
    user_email = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()
    user_phone = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['order_number', 'current_status']

    def get_payment(self, obj):
        try:
            return {'id': str(obj.payment.id), 'current_status': obj.payment.current_status}
        except Exception:
            return None

    def get_user_email(self, obj):
        return obj.user.email

    def get_user_name(self, obj):
        try:
            return obj.user.profile.full_name
        except Exception:
            return ''

    def get_user_phone(self, obj):
        try:
            return obj.user.profile.phone
        except Exception:
            return ''
