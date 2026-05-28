from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Refund, RefundStatusHistory
from .serializers import RefundSerializer


class RefundViewSet(viewsets.ModelViewSet):
    queryset = Refund.objects.all()
    serializer_class = RefundSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'ADM':
            qs = Refund.objects.all()
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(current_status=status_filter)
            return qs
        return Refund.objects.filter(requested_by=self.request.user)

    def perform_create(self, serializer):
        serializer.save(requested_by=self.request.user, current_status='REQUESTED')

    @action(detail=True, methods=['post'])
    def review(self, request, pk=None):
        if request.user.role != 'ADM':
            return Response({'detail': 'Only admins can review refunds'}, status=status.HTTP_403_FORBIDDEN)

        refund = self.get_object()
        decision = request.data.get('decision')
        remarks = request.data.get('remarks', '')
        refund_method = request.data.get('refund_method')

        if decision not in ('APPROVED', 'REJECTED'):
            return Response({'detail': 'Decision must be APPROVED or REJECTED'}, status=status.HTTP_400_BAD_REQUEST)

        old_status = refund.current_status
        refund.current_status = decision
        refund.admin_remarks = remarks
        refund.reviewed_by = request.user
        refund.reviewed_at = timezone.now()
        if refund_method:
            refund.refund_method = refund_method
        refund.save()

        RefundStatusHistory.objects.create(
            refund=refund,
            from_status=old_status,
            to_status=decision,
            changed_by=request.user,
            remarks=remarks,
        )

        serializer = self.get_serializer(refund)
        return Response(serializer.data)
