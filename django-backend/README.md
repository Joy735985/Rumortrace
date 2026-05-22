# RumorTrace Django Backend

Complete Django REST Framework backend for the RumorTrace research platform.

## Quick Setup on macOS

### Prerequisites
- Python 3.10+ installed
- PostgreSQL installed (via Homebrew: `brew install postgresql@15`)
- pip or pipenv for package management

### Step-by-Step Setup

```bash
# 1. Create and navigate to the backend directory
mkdir rumortrace-backend
cd rumortrace-backend

# 2. Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# 3. Install dependencies (copy requirements.txt first)
pip install -r requirements.txt

# 4. Start PostgreSQL (if not running)
brew services start postgresql@15

# 5. Create the database
createdb rumortrace_db

# 6. Create environment file
cp .env.example .env
# Edit .env with your settings

# 7. Run migrations
python manage.py makemigrations users network propagation analytics
python manage.py migrate

# 8. Create a superuser (admin)
python manage.py createsuperuser

# 9. Run the development server
python manage.py runserver
```

### Environment Variables (.env)

```
DEBUG=True
SECRET_KEY=your-secret-key-here-change-in-production
DATABASE_URL=postgres://localhost/rumortrace_db
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

### API Endpoints (Phase 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Login and get JWT tokens |
| POST | `/api/auth/logout/` | Logout (blacklist refresh token) |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET | `/api/auth/me/` | Get current user profile |

### Testing the API

```bash
# Register a user
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123",
    "password_confirm": "testpass123",
    "full_name": "Test User",
    "age": 25,
    "education_level": "undergraduate",
    "location_type": "urban",
    "digital_literacy": 3,
    "informed_consent": true
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

### Project Structure

```
rumortrace-backend/
├── rumortrace/          # Main project settings
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── users/               # User authentication app
│   ├── __init__.py
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   └── urls.py
├── network/             # Network graph app (Phase 3)
├── propagation/         # Post propagation app (Phase 2)
├── analytics/           # Analytics app (Phase 5)
├── manage.py
├── requirements.txt
└── .env.example
```

### Connecting to React Frontend

1. Make sure CORS is properly configured (already done in settings.py)
2. Set `NEXT_PUBLIC_API_URL=http://localhost:8000/api` in your Next.js `.env.local`
3. Start both servers:
   - Django: `python manage.py runserver` (port 8000)
   - Next.js: `pnpm dev` (port 3000)

---

## Phase 2 — Social Feed API

### New Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/` | List all posts |
| GET | `/api/posts/feed/` | Get personalized feed for current user |
| GET | `/api/posts/{id}/` | Get single post |
| POST | `/api/posts/{id}/share/` | Record share action |
| POST | `/api/posts/{id}/react/` | Record react action |
| GET | `/api/posts/{id}/factcheck/` | Get fact-check status |
| GET | `/api/experiments/` | List experiments (admin only) |
| POST | `/api/experiments/` | Create experiment (admin only) |
| POST | `/api/experiments/{id}/reveal_factcheck/` | Reveal fact-check for experiment |
| POST | `/api/experiments/{id}/hide_factcheck/` | Hide fact-check for experiment |

### Creating Test Data

```bash
# Login to Django admin at http://localhost:8000/admin/

# Or use the shell to create test data:
python manage.py shell

# In the shell:
from users.models import User
from propagation.models import Experiment, Post

# Get or create admin user
admin = User.objects.filter(is_staff=True).first()

# Create an experiment
exp = Experiment.objects.create(
    name="Test Experiment 1",
    information_type="false_charged",
    participant_group="A",
    status="active",
    created_by=admin
)

# Create a post
Post.objects.create(
    experiment=exp,
    title="Breaking: Major Tech Company Announcement",
    content="A viral message claims that a major technology company is planning significant changes. This message urges people to share widely before it gets removed.",
    factcheck_content="MISLEADING: This claim contains inaccuracies. No credible sources confirm these allegations.",
    is_factcheck_revealed=False
)

# Create another post with revealed fact-check
Post.objects.create(
    experiment=exp,
    title="New Health Study Results",
    content="Researchers have published findings about a new health approach. The study suggests promising results but experts advise caution.",
    factcheck_content="VERIFIED: This study has been peer-reviewed and published in a reputable journal.",
    is_factcheck_revealed=True
)
```

### Testing Share/React

```bash
# First, get your access token
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "testpass123"}' | jq -r '.access')

# Get feed
curl -X GET http://localhost:8000/api/posts/feed/ \
  -H "Authorization: Bearer $TOKEN"

# Share a post (replace 1 with actual post ID)
curl -X POST http://localhost:8000/api/posts/1/share/ \
  -H "Authorization: Bearer $TOKEN"

# React to a post
curl -X POST http://localhost:8000/api/posts/1/react/ \
  -H "Authorization: Bearer $TOKEN"

# View fact-check
curl -X GET http://localhost:8000/api/posts/1/factcheck/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## Phase 3 — Network Graph API

### New Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/network/graph/` | Get network graph (all users) |
| GET | `/api/network/graph/?post={id}` | Get network graph for specific post |
| GET | `/api/network/graph/stats/` | Get network statistics |
| GET | `/api/network/connections/` | List all connections |
| POST | `/api/network/connections/` | Create connection (admin only) |
| DELETE | `/api/network/connections/{id}/` | Delete connection (admin only) |

### Generate Test Network

```bash
# Generate 20 test users with 40 connections
python manage.py generate_network --users=20 --connections=40

# Clear existing and regenerate
python manage.py generate_network --users=30 --connections=60 --clear

# The command will create:
# - Test users: test_user_001@rumortrace.test ... test_user_020@rumortrace.test
# - Password for all: testpass123
# - Bidirectional connections between users
```

### Testing Network API

```bash
# Get your access token
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "test_user_001@rumortrace.test", "password": "testpass123"}' | jq -r '.access')

# Get full network graph
curl -X GET http://localhost:8000/api/network/graph/ \
  -H "Authorization: Bearer $TOKEN"

# Get network graph for specific post
curl -X GET "http://localhost:8000/api/network/graph/?post=1" \
  -H "Authorization: Bearer $TOKEN"

# Get network statistics
curl -X GET http://localhost:8000/api/network/graph/stats/ \
  -H "Authorization: Bearer $TOKEN"

# List all connections
curl -X GET http://localhost:8000/api/network/connections/ \
  -H "Authorization: Bearer $TOKEN"
```

### Network Graph Response Format

```json
{
  "nodes": [
    {
      "id": 1,
      "label": "User_01",
      "status": "seed",
      "timestamp": "2026-05-20T14:32:00Z"
    },
    {
      "id": 2,
      "label": "User_02",
      "status": "shared",
      "timestamp": "2026-05-20T14:35:00Z"
    },
    {
      "id": 3,
      "label": "User_03",
      "status": "unseen",
      "timestamp": null
    }
  ],
  "edges": [
    {"source": 1, "target": 2},
    {"source": 1, "target": 3},
    {"source": 2, "target": 3}
  ]
}
```

### Node Status Values

| Status | Color | Description |
|--------|-------|-------------|
| `unseen` | Gray (#9CA3AF) | User has not seen the post yet |
| `shared` | Red (#EF4444) | User shared the post |
| `factchecked` | Green (#22C55E) | User viewed fact-check before sharing |
| `reacted` | Yellow (#EAB308) | User reacted only, did not share |
| `seed` | Blue (#3B82F6) | Original seed node (first user) |

### Frontend D3.js Installation (macOS)

```bash
# In your Next.js frontend directory
pnpm add d3
pnpm add -D @types/d3
```

### Network Graph Features

1. **Force-directed layout** - Nodes repel each other, edges attract connected nodes
2. **Zoom and pan** - Use mouse wheel to zoom, drag to pan
3. **Node tooltips** - Hover over nodes to see user info and action timestamps
4. **Click for details** - Click a node to open the activity panel with full user log
5. **Auto-refresh** - Graph updates every 10 seconds from the API
6. **Color-coded nodes** - Visual representation of sharing behavior
7. **Legend** - Bottom-left corner explains node colors
