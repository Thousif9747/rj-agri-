from decimal import Decimal
from unittest.mock import patch
from django.test import TestCase
from rest_framework.test import APIClient
from .models import User
from apps.catalog.models import Category, Product
from apps.orders.models import Order
from apps.payments.models import Payment
from django.utils import timezone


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

    def test_admin_payment_mode_controls_guest_options_and_order_method(self):
        config = Payment.objects.create(expected_amount=0, qr_reference='CONFIG-METHODS', expires_at=timezone.now(), checkout_mode='online', upi_id='merchant@upi')
        response = self.client.get('/api/payments/config/')
        self.assertEqual(response.data['available_methods'], ['online'])
        data = self.session()
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + data['access'])
        response = self.client.post('/api/orders/', {'payment_method': 'cod'}, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('payment method', response.data['detail'])
        config.upi_id = ''
        config.save(update_fields=['upi_id'])
        self.assertEqual(self.client.get('/api/payments/config/').data['available_methods'], [])

    def test_admin_can_switch_checkout_payment_methods(self):
        admin = User.objects.create_user(email='admin@example.com', role='ADM')
        self.client.force_authenticate(user=admin)
        response = self.client.patch('/api/payments/config/', {'checkout_mode': 'cod'}, format='json')
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data['available_methods'], ['cod'])
        self.assertEqual(Payment.objects.get(order__isnull=True).checkout_mode, 'cod')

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
