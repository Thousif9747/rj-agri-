import os
import sys
from pathlib import Path
import django

# Setup Django
BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from apps.accounts.models import User
from django.core.files.base import ContentFile
import requests

email = 'rjbro@gmail.com'

try:
    user = User.objects.get(email=email)
except User.DoesNotExist:
    print('user-not-found')
    sys.exit(1)

profile = getattr(user, 'profile', None)
if not profile:
    from apps.accounts.models import UserProfile
    profile, _ = UserProfile.objects.get_or_create(user=user)

# Update details
profile.full_name = 'RJ Bro'
profile.gender = 'M'
profile.gst_number = ''
profile.addresses = [{
    'label': 'Home',
    'line1': '1 Farm Road',
    'city': 'Local',
    'state': 'State',
    'pincode': '000000'
}]

# Download placeholder avatar and save
try:
    resp = requests.get('https://via.placeholder.com/300.png', timeout=10)
    if resp.status_code == 200:
        img_content = ContentFile(resp.content)
        profile.avatar.save('rjbro_avatar.png', img_content, save=False)
    else:
        print('avatar-download-failed', resp.status_code)
except Exception as e:
    print('avatar-download-exception', str(e))

profile.save()
print('profile-updated', user.email)
