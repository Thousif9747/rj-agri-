from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Payment, PaymentProof, PaymentStatusHistory
from .serializers import PaymentSerializer, PaymentProofSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'ADM':
            qs = Payment.objects.all()
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(current_status=status_filter)
            return qs
        return Payment.objects.filter(order__user=self.request.user)

    @action(detail=True, methods=['post'])
    def upload_proof(self, request, pk=None):
        payment = self.get_object()
        if payment.current_status not in ('INITIATED', 'PROOF_UPLOADED', 'REJECTED'):
            return Response({'detail': 'Cannot upload proof for this payment'}, status=status.HTTP_400_BAD_REQUEST)

        image_url = request.data.get('image_url')
        if not image_url:
            return Response({'detail': 'image_url is required'}, status=status.HTTP_400_BAD_REQUEST)

        PaymentProof.objects.filter(payment=payment, is_current=True).update(is_current=False)

        proof = PaymentProof.objects.create(
            payment=payment,
            image_url=image_url,
            file_size_bytes=request.data.get('file_size_bytes', 0),
            uploaded_by=request.user,
            is_current=True,
        )

        old_status = payment.current_status
        payment.current_status = 'PROOF_UPLOADED'
        payment.save()

        PaymentStatusHistory.objects.create(
            payment=payment,
            from_status=old_status,
            to_status='PROOF_UPLOADED',
            changed_by=request.user,
            proof=proof,
            remarks='Payment proof uploaded',
        )

        serializer = self.get_serializer(payment)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def review(self, request, pk=None):
        if request.user.role != 'ADM':
            return Response({'detail': 'Only admins can review payments'}, status=status.HTTP_403_FORBIDDEN)

        payment = self.get_object()
        decision = request.data.get('decision')
        remarks = request.data.get('remarks', '')

        if decision not in ('APPROVED', 'REJECTED'):
            return Response({'detail': 'Decision must be APPROVED or REJECTED'}, status=status.HTTP_400_BAD_REQUEST)

        old_status = payment.current_status
        payment.current_status = decision
        payment.admin_remarks = remarks
        payment.reviewed_by = request.user
        payment.reviewed_at = timezone.now()
        payment.save()

        new_order_status = 'PAYMENT_APPROVED' if decision == 'APPROVED' else 'PAYMENT_REJECTED'
        payment.order.current_status = new_order_status
        payment.order.save()

        PaymentStatusHistory.objects.create(
            payment=payment,
            from_status=old_status,
            to_status=decision,
            changed_by=request.user,
            remarks=remarks,
        )

        serializer = self.get_serializer(payment)
        return Response(serializer.data)


class PaymentProofViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PaymentProof.objects.all()
    serializer_class = PaymentProofSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PaymentProof.objects.filter(payment__order__user=self.request.user)
