import uuid
from datetime import datetime
from decimal import Decimal
from django.db import transaction
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Order, OrderItem, OrderStatusHistory
from .serializers import OrderSerializer
from apps.commerce.models import CartItem
from apps.commerce.utils import get_best_offer
from apps.payments.models import Payment
from apps.catalog.models import Product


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

        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(current_status=status_filter)

        date_from = self.request.query_params.get('date_from')
        if date_from:
            qs = qs.filter(created_at__gte=date_from)
        date_to = self.request.query_params.get('date_to')
        if date_to:
            qs = qs.filter(created_at__lte=date_to)

        if self.request.user.role == 'ADM':
            customer = self.request.query_params.get('customer')
            if customer:
                qs = qs.filter(user__email__icontains=customer)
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

        payment_method = request.data.get('payment_method', 'online')

        subtotal = sum(item.product.base_price * item.quantity for item in cart_items)
        total_discount = 0
        order_items_data = []

        for cart_item in cart_items:
            offer, per_unit_discount = get_best_offer(cart_item.product)
            discounted_unit = float(cart_item.product.base_price) - per_unit_discount
            if discounted_unit < 0:
                discounted_unit = 0
            item_discount = round(per_unit_discount * cart_item.quantity, 2)
            total_discount += item_discount
            order_items_data.append({
                'cart_item': cart_item,
                'offer': offer,
                'unit_price': round(discounted_unit, 2),
                'line_total': round(discounted_unit * cart_item.quantity, 2),
                'discount_amount': item_discount,
            })

        net_items_total = subtotal - Decimal(str(total_discount))
        if net_items_total < 0:
            net_items_total = Decimal('0')

        cgst = (net_items_total * Decimal('0.09')).quantize(Decimal('0.01'))
        sgst = (net_items_total * Decimal('0.09')).quantize(Decimal('0.01'))
        total_amount = net_items_total + cgst + sgst

        order_number = generate_order_number()
        addr = self._resolve_shipping_address(request)

        profile = getattr(request.user, 'profile', None)
        order = Order.objects.create(
            user=request.user,
            order_number=order_number,
            current_status='PENDING',
            subtotal=subtotal,
            discount_amount=total_discount,
            cgst_amount=cgst,
            sgst_amount=sgst,
            total_amount=total_amount,
            shipping_full_name=request.data.get('shipping_full_name', profile.full_name if profile else ''),
            shipping_phone=request.data.get('shipping_phone', profile.phone if profile else ''),
            shipping_address_line1=addr.get('shipping_address_line1', ''),
            shipping_address_line2=addr.get('shipping_address_line2', ''),
            shipping_city=addr.get('shipping_city', ''),
            shipping_state=addr.get('shipping_state', ''),
            shipping_postal_code=addr.get('shipping_postal_code', ''),
            shipping_country=addr.get('shipping_country', 'India'),
        )

        for data in order_items_data:
            OrderItem.objects.create(
                order=order,
                product_id=data['cart_item'].product_id,
                product_name=data['cart_item'].product.name,
                product_slug=data['cart_item'].product.slug,
                unit_price=data['unit_price'],
                quantity=data['cart_item'].quantity,
                line_total=data['line_total'],
                applied_offer_id=data['offer'].id if data['offer'] else None,
                applied_offer_name=data['offer'].name if data['offer'] else '',
                discount_amount=data['discount_amount'],
            )

        OrderStatusHistory.objects.create(
            order=order,
            to_status='PENDING',
            changed_by=request.user,
            remarks='Order placed',
        )

        if payment_method == 'cod':
            payment = Payment.objects.create(
                order=order,
                expected_amount=total_amount,
                current_status='COD',
                chosen_method='cod',
                qr_reference=f'COD-{uuid.uuid4().hex[:8].upper()}',
                expires_at=datetime.now(),
            )
        else:
            payment = Payment.objects.create(
                order=order,
                expected_amount=total_amount,
                qr_reference=f'QR-{uuid.uuid4().hex[:8].upper()}',
                expires_at=datetime.now(),
            )

            config_payment = Payment.objects.filter(order__isnull=True).first()
            if config_payment:
                payment.qr_code_image = config_payment.qr_code_image
                payment.upi_id = config_payment.upi_id
                payment.payment_details = config_payment.payment_details
                payment.save()

        cart_items.delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def _is_cod_order(self, order):
        try:
            return order.payment.chosen_method == 'cod'
        except Exception:
            return False

    @action(detail=True, methods=['patch'])
    @transaction.atomic
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Order.STATUS_CHOICES):
            return Response({'detail': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.current_status
        is_cod = self._is_cod_order(order)

        if is_cod:
            allowed_cod_transitions = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
            if new_status not in allowed_cod_transitions:
                return Response({'detail': 'Invalid status transition for COD order'}, status=status.HTTP_400_BAD_REQUEST)

        order.current_status = new_status

        if new_status == 'PROCESSING' and old_status != 'PROCESSING':
            for item in order.items.all():
                product = Product.objects.select_for_update().get(id=item.product_id)
                if product.stock < item.quantity:
                    return Response(
                        {'detail': f'Insufficient stock for "{product.name}". Available: {product.stock}, required: {item.quantity}'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                product.stock -= item.quantity
                product.save(update_fields=['stock'])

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
