import os
import sys
import decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
try:
    import django
    django.setup()
except Exception:
    os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'
    import django
    django.setup()

from django.db import transaction

try:
    from apps.catalog import models as catalog_models
except Exception as e:
    print('Failed to import catalog models:', e)
    sys.exit(1)

Category = getattr(catalog_models, 'Category', None)
Product = getattr(catalog_models, 'Product', None)

if Category is None:
    print('Category model not found in apps.catalog.models')
    sys.exit(1)

if Product is None:
    print('Product model not found in apps.catalog.models')


def field_names(model):
    return {f.name for f in model._meta.get_fields()}


with transaction.atomic():
    # Create or get category `weed`
    cat_lookup = {}
    cat_defaults = {}
    cfields = field_names(Category)
    if 'slug' in cfields:
        cat_lookup['slug'] = 'weed'
        cat_defaults['name'] = 'weed'
    else:
        cat_lookup['name'] = 'weed'

    category, created = Category.objects.get_or_create(**cat_lookup, defaults=cat_defaults)
    print('Category:', category.id if hasattr(category, 'id') else category.pk, 'created=', created)

    if Product is None:
        print('Skipping product creation because Product model is missing.')
        sys.exit(0)

    pfields = field_names(Product)
    prod_lookup = {}
    if 'slug' in pfields:
        prod_lookup['slug'] = 'weed-placeholder'
    else:
        prod_lookup['name'] = 'Weed Placeholder'

    prod_defaults = {}
    if 'name' in pfields:
        prod_defaults['name'] = 'Weed Placeholder'
    if 'price' in pfields:
        try:
            prod_defaults['price'] = decimal.Decimal('9.99')
        except Exception:
            prod_defaults['price'] = 9.99
    if 'description' in pfields:
        prod_defaults['description'] = 'Placeholder product created by script'
    if 'is_active' in pfields:
        prod_defaults['is_active'] = True
    # attach category if product has a category FK
    if 'category' in pfields and category is not None:
        prod_defaults['category'] = category

    product, pcreated = Product.objects.get_or_create(**prod_lookup, defaults=prod_defaults)
    print('Product:', getattr(product, 'id', getattr(product, 'pk', None)), 'created=', pcreated)

    print('Done')
