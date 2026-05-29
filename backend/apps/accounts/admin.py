from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, UserProfile


class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = [UserProfileInline]
    readonly_fields = ('last_login', 'date_joined')
    list_display = ['email', 'role', 'profile_full_name', 'is_active', 'email_verified', 'date_joined']
    list_filter = ['role', 'is_active', 'email_verified']
    search_fields = ['email', 'profile__full_name', 'profile__phone']
    ordering = ['-date_joined']
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Permissions', {'fields': ('role', 'is_active', 'is_staff', 'is_superuser', 'email_verified')}),
        ('Important Dates', {'fields': ('last_login', 'date_joined')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'role'),
        }),
    )

    def profile_full_name(self, obj):
        return obj.profile.full_name if hasattr(obj, 'profile') else ''
    profile_full_name.short_description = 'Full Name'


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'full_name', 'phone', 'address_count']
    search_fields = ['full_name', 'phone', 'user__email']

    def address_count(self, obj):
        return len(obj.addresses or [])
    address_count.short_description = 'Addresses'
