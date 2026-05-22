"""
Custom User model for RumorTrace research platform.
"""
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Custom user manager for email-based authentication."""
    
    def create_user(self, email, password=None, **extra_fields):
        """Create and return a regular user."""
        if not email:
            raise ValueError('Users must have an email address')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        """Create and return a superuser."""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_admin', True)
        extra_fields.setdefault('informed_consent', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User model for RumorTrace research participants.
    Uses email for authentication instead of username.
    """
    
    EDUCATION_CHOICES = [
        ('high_school', 'High School'),
        ('undergraduate', 'Undergraduate'),
        ('graduate', 'Graduate'),
    ]
    
    LOCATION_CHOICES = [
        ('urban', 'Urban'),
        ('semi_urban', 'Semi-Urban'),
        ('rural', 'Rural'),
    ]
    
    # Authentication fields
    email = models.EmailField(unique=True, max_length=255)
    
    # Demographics (for research purposes)
    full_name = models.CharField(max_length=255)
    age = models.PositiveIntegerField(null=True, blank=True)
    education_level = models.CharField(
        max_length=20, 
        choices=EDUCATION_CHOICES,
        default='undergraduate'
    )
    location_type = models.CharField(
        max_length=20,
        choices=LOCATION_CHOICES,
        default='urban'
    )
    digital_literacy = models.PositiveIntegerField(
        default=3,
        help_text='Self-rated digital literacy level (1-5)'
    )
    
    # Research consent
    informed_consent = models.BooleanField(
        default=False,
        help_text='User has provided informed consent for research participation'
    )
    
    # Anonymized identifier for research data
    anonymized_id = models.CharField(
        max_length=20, 
        unique=True, 
        null=True, 
        blank=True,
        help_text='Anonymized identifier (e.g., User_001)'
    )
    
    # Participant group assignment for experiments
    participant_group = models.CharField(
        max_length=1,
        choices=[('A', 'Group A'), ('B', 'Group B'), ('C', 'Group C')],
        null=True,
        blank=True
    )
    
    # Permissions
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_admin = models.BooleanField(
        default=False,
        help_text='Designates whether this user is a research administrator'
    )
    
    # Timestamps
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.anonymized_id or self.email}"
    
    def save(self, *args, **kwargs):
        # Generate anonymized ID if not set
        if not self.anonymized_id:
            # Get the next available ID
            last_user = User.objects.filter(
                anonymized_id__startswith='User_'
            ).order_by('-id').first()
            
            if last_user and last_user.anonymized_id:
                try:
                    last_num = int(last_user.anonymized_id.split('_')[1])
                    self.anonymized_id = f'User_{last_num + 1:03d}'
                except (ValueError, IndexError):
                    self.anonymized_id = 'User_001'
            else:
                self.anonymized_id = 'User_001'
        
        super().save(*args, **kwargs)
    
    @property
    def is_researcher(self):
        """Check if user has research admin privileges."""
        return self.is_admin or self.is_superuser
