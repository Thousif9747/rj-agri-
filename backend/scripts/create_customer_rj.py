import os
import sys
from pathlib import Path
import django

# Ensure the backend package root is on sys.path so we can import `config`
BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.append(str(BASE_DIR))

# Initialize Django so this script can be executed directly
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from apps.accounts.models import User
from rest_framework_simplejwt.tokens import RefreshToken

email = 'rjbro@gmail.com'
password = '123456'
full_name = 'RJ Bro'

if User.objects.filter(email=email).exists():
    user = User.objects.get(email=email)
    created = False
else:
    user = User.objects.create_user(email=email, password=password, role='CUS')
    user.email_verified = True
    user.save(update_fields=['email_verified'])
    created = True

refresh = RefreshToken.for_user(user)
access = str(refresh.access_token)
refresh_str = str(refresh)

print(f"created={created}")
print(f"user_id={user.id}")
print(f"email={user.email}")
print(f"access={access}")
print(f"refresh={refresh_str}")
print(f"password={password}")
