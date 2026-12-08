from django.contrib.auth.hashers import make_password
from django.db import migrations


def seed_design_accounts(apps, schema_editor):
    database = schema_editor.connection.alias
    User = apps.get_model("accounts", "User")
    Group = apps.get_model("auth", "Group")
    designer = Group.objects.using(database).get(name="Designer")
    for username in ("jhorlly", "jhon", "angel", "marko"):
        user, created = User.objects.using(database).get_or_create(
            username=username,
            defaults={"password": make_password(None)},
        )
        if created:
            user.groups.add(designer)


class Migration(migrations.Migration):
    dependencies = [("accounts", "0004_delete_smartsheetassigneealias")]
    operations = [migrations.RunPython(seed_design_accounts, migrations.RunPython.noop)]
