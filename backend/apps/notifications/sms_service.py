import logging
import re
import requests
from django.conf import settings

logger = logging.getLogger(__name__)


def clean_phone_number(phone):
    """Remove country code (+91) and non-digit chars for Fast2SMS."""
    digits = re.sub(r'\D', '', phone)
    if digits.startswith('91') and len(digits) == 12:
        digits = digits[2:]
    return digits


def send_sms(phone_number, message):
    """
    Send an SMS via Fast2SMS Quick route (no DLT needed).
    In development (no API key), logs to console.
    """
    api_key = settings.SMS_API_KEY
    sender_id = settings.SMS_SENDER_ID
    route = getattr(settings, 'SMS_ROUTE', 'q')

    if not api_key:
        logger.info(f'[SMS] To: {phone_number} | Message: {message}')
        return

    clean_number = clean_phone_number(phone_number)

    payload = {
        'sender_id': sender_id,
        'message': message,
        'language': 'english',
        'route': route,
        'numbers': clean_number,
    }

    try:
        logger.info(f'Sending SMS via Fast2SMS to {clean_number} (route={route})')
        response = requests.post(
            'https://www.fast2sms.com/dev/bulkV2',
            headers={
                'authorization': api_key,
                'Content-Type': 'application/json',
            },
            json=payload,
            timeout=10,
        )
        logger.info(f'Fast2SMS raw response: {response.status_code} {response.text}')
        data = response.json()
        if data.get('return'):
            logger.info(f'SMS sent successfully to {clean_number}')
        else:
            logger.error(f'Fast2SMS API error: {data}')
    except Exception as e:
        logger.error(f'Failed to send SMS: {e}')
