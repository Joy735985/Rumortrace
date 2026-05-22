"""
Management command to generate dummy network connections for testing.

Usage:
    python manage.py generate_network --users=20 --connections=40
"""
import random
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from users.models import User
from network.models import Connection


class Command(BaseCommand):
    help = 'Generate dummy users and network connections for testing'

    def add_arguments(self, parser):
        parser.add_argument(
            '--users',
            type=int,
            default=20,
            help='Number of test users to create (default: 20)'
        )
        parser.add_argument(
            '--connections',
            type=int,
            default=40,
            help='Number of connections to create (default: 40)'
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing test users and connections first'
        )

    def handle(self, *args, **options):
        num_users = options['users']
        num_connections = options['connections']
        clear_existing = options['clear']

        self.stdout.write(self.style.NOTICE(
            f'Generating network with {num_users} users and {num_connections} connections...'
        ))

        with transaction.atomic():
            if clear_existing:
                # Delete test users (those with test_ prefix in email)
                deleted_users, _ = User.objects.filter(
                    email__startswith='test_user_'
                ).delete()
                self.stdout.write(self.style.WARNING(
                    f'Deleted {deleted_users} existing test users'
                ))

            # Create test users
            created_users = []
            education_levels = ['high_school', 'undergraduate', 'graduate']
            location_types = ['urban', 'semi_urban', 'rural']

            for i in range(1, num_users + 1):
                email = f'test_user_{i:03d}@rumortrace.test'
                
                # Check if user already exists
                user, created = User.objects.get_or_create(
                    email=email,
                    defaults={
                        'full_name': f'Test User {i:03d}',
                        'age': random.randint(18, 65),
                        'education_level': random.choice(education_levels),
                        'location_type': random.choice(location_types),
                        'digital_literacy': random.randint(1, 5),
                        'informed_consent': True,
                    }
                )
                
                if created:
                    user.set_password('testpass123')
                    user.save()
                    self.stdout.write(f'  Created user: {email}')
                
                created_users.append(user)

            self.stdout.write(self.style.SUCCESS(
                f'Total users available: {len(created_users)}'
            ))

            # Create connections
            if len(created_users) < 2:
                raise CommandError('Need at least 2 users to create connections')

            # Calculate max possible connections
            max_connections = len(created_users) * (len(created_users) - 1) // 2
            num_connections = min(num_connections, max_connections)

            # Generate unique connection pairs
            existing_connections = set()
            for conn in Connection.objects.filter(
                from_user__in=created_users,
                to_user__in=created_users
            ):
                pair = tuple(sorted([conn.from_user_id, conn.to_user_id]))
                existing_connections.add(pair)

            connections_created = 0
            attempts = 0
            max_attempts = num_connections * 10

            while connections_created < num_connections and attempts < max_attempts:
                attempts += 1
                
                # Select two random users
                user1, user2 = random.sample(created_users, 2)
                
                # Create normalized pair for checking
                pair = tuple(sorted([user1.id, user2.id]))
                
                if pair not in existing_connections:
                    # Create bidirectional connection
                    Connection.objects.create(from_user=user1, to_user=user2)
                    Connection.objects.create(from_user=user2, to_user=user1)
                    
                    existing_connections.add(pair)
                    connections_created += 1
                    
                    if connections_created % 10 == 0:
                        self.stdout.write(f'  Created {connections_created} connections...')

            self.stdout.write(self.style.SUCCESS(
                f'Created {connections_created} connections (bidirectional)'
            ))

            # Summary
            self.stdout.write('\n' + self.style.SUCCESS('Network generation complete!'))
            self.stdout.write(f'  Total test users: {len(created_users)}')
            self.stdout.write(f'  Total connections: {Connection.objects.count()}')
            self.stdout.write(f'  Test user password: testpass123')
            self.stdout.write(f'  Test user emails: test_user_001@rumortrace.test ... test_user_{num_users:03d}@rumortrace.test')
