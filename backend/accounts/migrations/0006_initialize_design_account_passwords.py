import os

from django.contrib.auth.hashers import is_password_usable, make_password
from django.contrib.auth.password_validation import validate_password
from django.db import migrations


def initialize_design_account_passwords(apps, schema_editor):
    password = os.environ.get("DESIGNER_INITIAL_PASSWORD")
    if not password:
        return

    database = schema_editor.connection.alias
    User = apps.get_model("accounts", "User")
    designers = User.objects.using(database).filter(
        username__in=("jhorlly", "jhon", "angel", "marko"),
        groups__name="Designer",
        is_active=True,
        is_staff=False,
        is_superuser=False,
    )
    for designer in designers:
        if not is_password_usable(designer.password):
            validate_password(password, designer)
            designer.password = make_password(password)
            designer.save(using=database, update_fields=["password"])


class Migration(migrations.Migration):
    dependencies = [("accounts", "0005_seed_design_accounts")]
    operations = [migrations.RunPython(initialize_design_account_passwords, migrations.RunPython.noop)]
