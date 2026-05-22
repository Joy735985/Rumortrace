"""
WSGI config for RumorTrace project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rumortrace.settings')

application = get_wsgi_application()
