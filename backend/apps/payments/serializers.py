from rest_framework import serializers
from .models import Payment, PaymentProof, PaymentStatusHistory, Receipt


class PaymentProofSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentProof
        fields = ['id', 'payment', 'file', 'original_filename', 'file_type', 'customer_notes', 'file_size_bytes', 'uploaded_by', 'is_current', 'uploaded_at']
        read_only_fields = ['uploaded_by', 'uploaded_at', 'file_size_bytes', 'original_filename', 'file_type']


class PaymentStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentStatusHistory
        fields = '__all__'


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'


class PaymentSerializer(serializers.ModelSerializer):
    proofs = PaymentProofSerializer(many=True, read_only=True)
    status_history = PaymentStatusHistorySerializer(many=True, read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['current_status', 'qr_reference', 'qr_code_image', 'upi_id', 'payment_details', 'created_at', 'updated_at', 'reviewed_at']
