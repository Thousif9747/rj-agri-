from django.contrib import admin
from .models import Category, Product, Offer


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'parent', 'is_active', 'display_order']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['id','name', 'slug', 'category', 'base_price', 'stock', 'is_available', 'is_featured']
    prepopulated_fields = {'slug': ('name',)}



@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ['name', 'discount_type', 'discount_value', 'start_date', 'end_date', 'is_active']
