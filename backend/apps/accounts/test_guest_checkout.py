from decimal import Decimal
from unittest.mock import patch
from django.test import TestCase
from rest_framework.test import APIClient
from .models import User
from apps.catalog.models import Category, Product
from apps.orders.models import Order


class GuestCheckoutTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def session(self):
        response = self.client.post('/api/auth/guest-checkout/', {
            'full_name': 'Guest Farmer', 'phone': '9876543210',
        }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        return response.data

    def test_claimed_phone_never_grants_existing_account_access(self):
        existing = User.objects.create_user(email='existing@example.com', phone='+919876543210')
        data = self.session()
        guest = User.objects.get(pk=data['user']['id'])
        self.assertNotEqual(guest.id, existing.id)
        self.assertFalse(guest.has_usable_password())
        self.assertFalse(guest.phone_verified)
        self.assertEqual(guest.role, 'CUS')
        self.assertFalse(guest.is_staff)
        self.assertEqual(guest.profile.full_name, 'Guest Farmer')
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + data['access'])
        foreign = Order.objects.create(user=existing, order_number='RJ-PRIVATE', subtotal=1, total_amount=1)
        self.assertEqual(self.client.get(f'/api/orders/{foreign.id}/').status_code, 404)

    def test_contact_details_required_and_payment_settings_read_only(self):
        response = self.client.post('/api/auth/guest-checkout/', {'full_name': 'Guest', 'phone': 'bad'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.exists())
        self.assertEqual(self.client.get('/api/payments/config/').status_code, 200)
        self.assertEqual(self.client.patch('/api/payments/config/', {'upi_id': 'bad'}, format='json').status_code, 401)

    @patch('apps.orders.views.check_postal_code_serviceability')
    def test_guest_places_and_tracks_order_without_registration(self, serviceability):
        serviceability.return_value = {'serviceable': True}
        category = Category.objects.create(name='Seeds', slug='seeds')
        product = Product.objects.create(category=category, name='Seeds', slug='seeds', base_price=Decimal('100'), stock=5)
        data = self.session()
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + data['access'])
        response = self.client.post('/api/orders/', {
            'payment_method': 'cod', 'items': [{'product': str(product.id), 'quantity': 2}],
            'shipping_full_name': 'Guest Farmer', 'shipping_phone': '9876543210',
            'shipping_address': '1 Farm Road', 'shipping_city': 'Bengaluru',
            'shipping_state': 'Karnataka', 'shipping_postal_code': '560001',
        }, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(Decimal(response.data['total_amount']), Decimal('200'))
        order = Order.objects.get(pk=response.data['id'])
        self.assertEqual(order.shipping_full_name, 'Guest Farmer')
        self.assertEqual(order.shipping_phone, '9876543210')
        self.assertEqual(response.data['user_name'], 'Guest Farmer')
        self.assertEqual(response.data['user_phone'], '9876543210')
        self.assertEqual(response.data['user_email'], '')
        self.assertEqual(self.client.get(f'/api/orders/{order.id}/').status_code, 200)
        product.refresh_from_db()
        self.assertEqual(product.stock, 3)
