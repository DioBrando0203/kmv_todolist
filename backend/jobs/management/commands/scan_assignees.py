from django.core.management.base import BaseCommand

from jobs.services import scan_unresolved


class Command(BaseCommand):
    help = "Reads the enabled sheets and lists the people not linked to a local account yet."

    def handle(self, *args, **options):
        report = scan_unresolved()
        for name in report["unavailable"]:
            self.stderr.write(self.style.WARNING(f"Sheet not available: {name}"))
        for email in sorted(report["unknown_emails"]):
            self.stdout.write(f"Email without local account: {email}")
        self.stdout.write(self.style.SUCCESS(f"New names waiting for a link: {report['created']}"))
