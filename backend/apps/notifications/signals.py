from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.orders.models import OrderStatusHistory

from .services import create_notification


@receiver(post_save, sender=OrderStatusHistory)
def handle_order_status_change(sender, instance, created, **kwargs):
    """Create a notification when OrderStatusHistory is created.

    This fires when:
    - An order is placed (initial PENDING status history)
    - An admin updates the order status via update_status action
    """
    if not created:
        return

    order = instance.order
    new_status = instance.to_status
    create_notification(order, new_status)
