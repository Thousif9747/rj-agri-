from django.db import models

class Announcement(models.Model):
    text = models.CharField(max_length=500)
    is_active = models.BooleanField(default=True)
    link_url = models.URLField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('display_order', '-created_at')


class FestivalTheme(models.Model):
    name = models.CharField(max_length=120)
    preset = models.CharField(max_length=60, default='custom')
    message = models.CharField(max_length=220, blank=True)
    artwork = models.ImageField(upload_to='festival_themes/', blank=True, null=True)
    primary_color = models.CharField(max_length=7, default='#087F08')
    accent_color = models.CharField(max_length=7, default='#FF6B00')
    background_color = models.CharField(max_length=7, default='#FFF8E8')
    effect = models.CharField(max_length=20, default='petals', choices=[('none', 'None'), ('petals', 'Falling flowers'), ('leaves', 'Falling leaves'), ('confetti', 'Confetti'), ('stars', 'Stars'), ('fireworks', 'Fireworks')])
    toran = models.BooleanField(default=True)
    toran_style = models.CharField(max_length=20, default='marigold', choices=[('marigold', 'Mango and marigold'), ('jasmine', 'Mango and jasmine')])
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    priority = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('-priority', '-starts_at')
