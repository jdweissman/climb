#!/bin/bash
# Climb Quickstart Script
# Sets up local development environment

set -e

echo "🧗 Setting up Climb..."

# Check for Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is required. Install from https://docker.com"
    exit 1
fi

# Check for .env
if [ ! -f .env ]; then
    echo "📝 Creating .env from template..."
    cp .env.example .env
    echo "⚠️  Edit .env and add your API keys before starting"
fi

# Start services
echo "🚀 Starting services..."
docker-compose up -d

# Wait for database
echo "⏳ Waiting for database..."
sleep 5

# Check health
echo "🏥 Checking backend health..."
curl -s http://localhost:3001/health || echo "⚠️  Backend not ready yet, check logs with: docker-compose logs backend"

echo ""
echo "✅ Climb is running!"
echo ""
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend:  http://localhost:3001"
echo "📍 Database: localhost:5432"
echo ""
echo "📚 View logs: docker-compose logs -f"
echo "🛑 Stop:       docker-compose down"
