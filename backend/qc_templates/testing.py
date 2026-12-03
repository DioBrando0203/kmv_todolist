from . import services
from .models import Template


def published_template(user, items: int = 3, name: str = "Synthetic QC", **fields) -> Template:
    """A template whose version 1 is published with `items` synthetic checks."""
    template = Template.objects.create(name=name)
    draft = services.get_or_create_draft(template)
    for number in range(1, items + 1):
        services.add_item(draft, "General", f"Synthetic check {number}", **fields)
    services.publish(draft, user)
    return template
