from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from apps.accounts.models import User
from .models import FestivalTheme


class FestivalThemeTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.now = timezone.now()

    def test_only_active_scheduled_highest_priority_theme_is_public(self):
        base = dict(starts_at=self.now - timedelta(days=1), ends_at=self.now + timedelta(days=1), is_active=True)
        FestivalTheme.objects.create(name='Farmers Day', priority=1, **base)
        FestivalTheme.objects.create(name='Sankranti', priority=2, **base)
        FestivalTheme.objects.create(name='Future', priority=9, starts_at=self.now + timedelta(days=1), ends_at=self.now + timedelta(days=2), is_active=True)
        response = self.client.get('/api/announcements/themes/active/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['name'] for item in response.data], ['Sankranti'])

    def test_only_admin_can_manage_theme_and_dates_are_validated(self):
        payload = {'name': 'Diwali', 'preset': 'diwali', 'starts_at': self.now.isoformat(), 'ends_at': (self.now + timedelta(days=1)).isoformat()}
        self.assertEqual(self.client.post('/api/announcements/themes/admin/', payload, format='json').status_code, 401)
        admin = User.objects.create_user(email='theme-admin@example.com', role='ADM')
        self.client.force_authenticate(user=admin)
        self.assertEqual(self.client.post('/api/announcements/themes/admin/', {**payload, 'ends_at': (self.now - timedelta(days=1)).isoformat()}, format='json').status_code, 400)
        response = self.client.post('/api/announcements/themes/admin/', {**payload, 'toran_style': 'jasmine', 'effect': 'fireworks'}, format='json')
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data['toran_style'], 'jasmine')
        self.assertEqual(response.data['effect'], 'fireworks')
