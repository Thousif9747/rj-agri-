from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('payments', '0001_initial')]

    operations = [
        migrations.AddField(
            model_name='payment',
            name='checkout_mode',
            field=models.CharField(choices=[('both', 'COD and UPI'), ('cod', 'COD only'), ('online', 'UPI only')], default='both', max_length=10),
        ),
    ]
