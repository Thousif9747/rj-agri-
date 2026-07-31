from decimal import Decimal
from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.models import Category, Product
from apps.payments.models import Payment
from .models import Order


class GstInclusiveOrderCreationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='inclusive-gst@example.com',
            password='test-password',
            phone='9999999999',
        )
        category = Category.objects.create(name='Threads', slug='threads')
        self.product = Product.objects.create(
            category=category,
            name='Silk Thread',
            slug='silk-thread',
            base_price=Decimal('320.00'),
            stock=5,
        )
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    @patch('apps.orders.views.check_postal_code_serviceability')
    def test_inclusive_price_is_order_and_payment_total(self, serviceability):
        serviceability.return_value = {
            'serviceable': True,
            'code': 'SERVICEABLE',
            'message': 'Delivery is available.',
        }

        response = self.client.post(
            '/api/orders/',
            {
                'payment_method': 'cod',
                'items': [{'product': str(self.product.id), 'quantity': 1}],
                'shipping_full_name': 'Test Customer',
                'shipping_phone': '9999999999',
                'shipping_address': '1 Market Road',
                'shipping_city': 'Bengaluru',
                'shipping_state': 'Karnataka',
                'shipping_postal_code': '560001',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201, response.data)
        order = Order.objects.get(id=response.data['id'])
        self.assertEqual(order.subtotal, Decimal('320.00'))
        self.assertEqual(order.total_amount, Decimal('320.00'))
        self.assertEqual(order.cgst_amount, Decimal('24.41'))
        self.assertEqual(order.sgst_amount, Decimal('24.41'))
        self.assertEqual(
            Payment.objects.get(order=order).expected_amount,
            Decimal('320.00'),
        )
