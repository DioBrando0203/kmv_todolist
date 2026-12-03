from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models
from django.db.models.functions import Lower, Trim


class User(AbstractUser):
    pass


class SmartsheetAssigneeAlias(models.Model):
    sheet_id = models.CharField(max_length=20, validators=[RegexValidator(r"^[1-9][0-9]{0,19}$")])
    column_id = models.CharField(max_length=20, validators=[RegexValidator(r"^[1-9][0-9]{0,19}$")])
    source_name = models.CharField(max_length=255)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                "sheet_id",
                "column_id",
                Lower(Trim("source_name")),
                name="accounts_unique_smartsheet_assignee_alias",
            ),
        ]

    def __str__(self):
        return self.source_name
