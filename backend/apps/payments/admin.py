from django.contrib import admin
from .models import Payment, PaymentProof, PaymentStatusHistory


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['qr_reference', 'order', 'current_status', 'expected_amount', 'created_at']
    list_filter = ['current_status']
    search_fields = ['qr_reference', 'order__order_number']


@admin.register(PaymentProof)
class PaymentProofAdmin(admin.ModelAdmin):
    list_display = ['payment', 'is_current', 'uploaded_at', 'file_size_bytes']


@admin.register(PaymentStatusHistory)
class PaymentStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ['payment', 'from_status', 'to_status', 'changed_by', 'created_at']
