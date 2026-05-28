from rest_framework import serializers
from .models import Refund, RefundStatusHistory


class RefundStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = RefundStatusHistory
        fields = '__all__'


class RefundSerializer(serializers.ModelSerializer):
    status_history = RefundStatusHistorySerializer(many=True, read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Refund
        fields = '__all__'
        read_only_fields = ['current_status', 'created_at', 'updated_at', 'reviewed_at']
