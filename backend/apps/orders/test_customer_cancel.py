from decimal import Decimal
from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.models import Category, Product, ProductVariant
from apps.payments.models import Payment
from .models import Order


class CustomerCancellationTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.customer = User.objects.create_user(email='farmer@example.com')
        self.other = User.objects.create_user(email='other@example.com')
        self.admin = User.objects.create_user(email='admin@example.com', role='ADM')
        category = Category.objects.create(name='Seeds', slug='seeds')
        self.product = Product.objects.create(
            category=category, name='Seeds', slug='seeds', base_price=100, stock=5,
        )
        self.client.force_authenticate(self.customer)

    def place_order(self, variant=None):
        item = {'product': str(self.product.pk), 'quantity': 2}
        if variant:
            item['variant'] = str(variant.pk)
        with patch('apps.orders.views.check_postal_code_serviceability', return_value={'serviceable': True}):
            response = self.client.post('/api/orders/', {
                'payment_method': 'cod', 'items': [item],
                'shipping_postal_code': '560001',
            }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        return Order.objects.get(pk=response.data['id'])

    def cancel(self, order):
        return self.client.post(f'/api/orders/{order.pk}/cancel/', {}, format='json')

    def test_pending_cancellation_restores_stock_once_and_expires_cod(self):
        order = self.place_order()
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)
        response = self.cancel(order)
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data['current_status'], 'CANCELLED')
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)
        self.assertEqual(Payment.objects.get(order=order).current_status, 'EXPIRED')
        self.assertEqual(order.status_history.filter(to_status='CANCELLED').count(), 1)
        self.assertEqual(self.cancel(order).status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_processing_does_not_reserve_stock_twice(self):
        order = self.place_order()
        self.client.force_authenticate(self.admin)
        response = self.client.patch(f'/api/orders/{order.pk}/update_status/', {'status': 'PROCESSING'}, format='json')
        self.assertEqual(response.status_code, 200, response.data)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)
        self.client.force_authenticate(self.customer)
        self.assertEqual(self.cancel(order).status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_variant_cancellation_restores_variant_stock(self):
        variant = ProductVariant.objects.create(product=self.product, name='1 kg', price=Decimal('100'), stock=5)
        order = self.place_order(variant)
        variant.refresh_from_db()
        self.assertEqual(variant.stock, 3)
        self.assertEqual(self.cancel(order).status_code, 200)
        variant.refresh_from_db()
        self.product.refresh_from_db()
        self.assertEqual(variant.stock, 5)
        self.assertEqual(self.product.stock, 5)

    def test_foreign_and_shipped_orders_cannot_be_cancelled(self):
        order = self.place_order()
        self.client.force_authenticate(self.other)
        self.assertEqual(self.cancel(order).status_code, 404)
        self.client.force_authenticate(self.customer)
        order.current_status = 'SHIPPED'
        order.save(update_fields=['current_status'])
        self.assertEqual(self.cancel(order).status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

    def test_customer_cannot_bypass_cancellation_rules_with_staff_endpoint(self):
        order = self.place_order()
        response = self.client.patch(f'/api/orders/{order.pk}/update_status/', {'status': 'SHIPPED'}, format='json')
        self.assertEqual(response.status_code, 403)
        order.refresh_from_db()
        self.assertEqual(order.current_status, 'PENDING')

    def test_payment_actions_cannot_reopen_cancelled_order(self):
        order = self.place_order()
        payment = Payment.objects.get(order=order)
        self.assertEqual(self.cancel(order).status_code, 200)
        response = self.client.post(f'/api/payments/{payment.pk}/upload_proof/', {}, format='json')
        self.assertEqual(response.status_code, 400)
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/payments/{payment.pk}/review/', {'decision': 'APPROVED'}, format='json')
        self.assertEqual(response.status_code, 400)
        order.refresh_from_db()
        self.assertEqual(order.current_status, 'CANCELLED')
