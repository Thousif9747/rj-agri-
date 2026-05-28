from .base import *

DEBUG = True
ALLOWED_HOSTS = ['*']
CORS_ALLOW_ALL_ORIGINS = True

INSTALLED_APPS += ['django_extensions']

STATIC_ROOT = BASE_DIR / 'staticfiles_dev'
MEDIA_ROOT = config('MEDIA_ROOT', default=BASE_DIR / 'media')
