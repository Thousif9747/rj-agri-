from apps.accounts.models import User
from rest_framework_simplejwt.tokens import RefreshToken

email = 'customer@example.com'
password = 'Password123!'
full_name = 'Test Customer'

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
