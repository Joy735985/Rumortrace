#!/bin/bash

# RumorTrace Django Backend Setup Script for macOS
# Run this script from the django-backend directory

set -e

echo "==================================="
echo "RumorTrace Backend Setup for macOS"
echo "==================================="

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed."
    echo "Install it with: brew install python3"
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "Error: PostgreSQL is not installed."
    echo "Install it with: brew install postgresql@15"
    echo "Then start it with: brew services start postgresql@15"
    exit 1
fi

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Create database if it doesn't exist
echo "Creating database (if not exists)..."
createdb rumortrace_db 2>/dev/null || echo "Database already exists"

# Copy .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "Please edit .env with your settings before proceeding!"
fi

# Run migrations
echo "Running migrations..."
python manage.py makemigrations users network propagation analytics
python manage.py migrate

echo ""
echo "==================================="
echo "Setup complete!"
echo "==================================="
echo ""
echo "Next steps:"
echo "1. Create a superuser: python manage.py createsuperuser"
echo "2. Run the server: python manage.py runserver"
echo ""
echo "The API will be available at: http://localhost:8000/api/"
echo "Admin panel at: http://localhost:8000/admin/"
