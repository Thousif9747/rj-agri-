import random
import logging
from django.core.mail import send_mail
from django.conf import settings
from .models import EmailOTP

logger = logging.getLogger(__name__)

def generate_otp():
    """Generate a 6-digit OTP."""
    return str(random.randint(100000, 999999))

def send_otp_email(email, otp, purpose):
    """Send OTP via email. In dev mode, logs to console via console backend."""
    purpose_labels = {
        'verify_email': 'Email Verification',
        'reset_password': 'Password Reset',
        'change_password': 'Password Change',
    }
    label = purpose_labels.get(purpose, 'OTP')
    subject = f'GNS - {label}'
    message = f'''Hello,

Your {label.lower()} OTP code is: {otp}

This code is valid for 10 minutes. If you did not request this, please ignore this email.

Thank you,
GNS Team'''
    
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email])
        logger.info(f'OTP email sent to {email} for purpose {purpose}')
    except Exception as e:
        logger.error(f'Failed to send OTP email to {email}: {e}')
        # In dev, still allow the OTP to be created
        pass

def create_and_send_otp(email, purpose, metadata=None):
    """Generate OTP, save to DB, and send via email. Returns the OTP object."""
    # Invalidate any previous unused OTPs for same email+purpose
    EmailOTP.objects.filter(email=email, purpose=purpose, is_used=False).update(is_used=True)
    
    otp_code = generate_otp()
    otp_obj = EmailOTP.objects.create(
        email=email,
        otp=otp_code,
        purpose=purpose,
        metadata=metadata or {},
    )
    send_otp_email(email, otp_code, purpose)
    return otp_obj
