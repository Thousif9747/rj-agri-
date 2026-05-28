from rest_framework import serializers
from .models import Payment, PaymentProof, PaymentStatusHistory


class PaymentProofSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentProof
        fields = ['id', 'payment', 'image_url', 'file_size_bytes', 'uploaded_by', 'is_current', 'uploaded_at']
        read_only_fields = ['uploaded_by', 'uploaded_at']


class PaymentStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentStatusHistory
        fields = '__all__'


class PaymentSerializer(serializers.ModelSerializer):
    proofs = PaymentProofSerializer(many=True, read_only=True)
    status_history = PaymentStatusHistorySerializer(many=True, read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['current_status', 'qr_reference', 'created_at', 'updated_at', 'reviewed_at']
