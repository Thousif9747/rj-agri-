import uuid
from datetime import datetime
from django.db import transaction
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Order, OrderItem, OrderStatusHistory
from .serializers import OrderSerializer
from apps.commerce.models import CartItem
from apps.payments.models import Payment


def generate_order_number():
    date_part = datetime.now().strftime('%Y%m%d')
    unique_part = str(uuid.uuid4().hex[:6].upper())
    return f'GNS-{date_part}-{unique_part}'


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Order.objects.all().prefetch_related('items', 'status_history')
        if self.request.user.role == 'ADM':
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(current_status=status_filter)
            return qs
        return qs.filter(user=self.request.user)

    def _resolve_shipping_address(self, request):
        address_id = request.data.get('address_id')
        if address_id:
            profile = request.user.profile
            for a in profile.addresses:
                if a.get('id') == address_id:
                    return {
                        'shipping_address_line1': a.get('address', ''),
                        'shipping_city': a.get('city', ''),
                        'shipping_state': a.get('state', ''),
                        'shipping_postal_code': a.get('postal_code', ''),
                        'shipping_country': a.get('country', 'India'),
                    }
        return {
            'shipping_address_line1': request.data.get('shipping_address', ''),
            'shipping_city': request.data.get('shipping_city', ''),
            'shipping_state': request.data.get('shipping_state', ''),
            'shipping_postal_code': request.data.get('shipping_postal_code', ''),
            'shipping_country': request.data.get('shipping_country', 'India'),
        }

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        cart_items = CartItem.objects.filter(user=request.user).select_related('product')
        if not cart_items.exists():
            return Response({'detail': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = sum(item.product.base_price * item.quantity for item in cart_items)
        total_amount = subtotal
        order_number = generate_order_number()
        addr = self._resolve_shipping_address(request)

        order = Order.objects.create(
            user=request.user,
            order_number=order_number,
            current_status='PENDING',
            subtotal=subtotal,
            total_amount=total_amount,
            **addr,
        )

        for cart_item in cart_items:
            OrderItem.objects.create(
                order=order,
                product_id=cart_item.product_id,
                product_name=cart_item.product.name,
                product_slug=cart_item.product.slug,
                unit_price=cart_item.product.base_price,
                quantity=cart_item.quantity,
                line_total=cart_item.product.base_price * cart_item.quantity,
            )

        OrderStatusHistory.objects.create(
            order=order,
            to_status='PENDING',
            changed_by=request.user,
            remarks='Order placed',
        )

        Payment.objects.create(
            order=order,
            expected_amount=total_amount,
            qr_reference=f'QR-{uuid.uuid4().hex[:8].upper()}',
            expires_at=datetime.now(),
        )

        cart_items.delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Order.STATUS_CHOICES):
            return Response({'detail': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.current_status
        order.current_status = new_status
        order.save()

        OrderStatusHistory.objects.create(
            order=order,
            from_status=old_status,
            to_status=new_status,
            changed_by=request.user,
            remarks=request.data.get('remarks', ''),
        )

        serializer = self.get_serializer(order)
        return Response(serializer.data)
