#!/bin/bash

# EdTech Micro-Frontend Platform Startup Script
# All services use webpack for Module Federation compatibility

set -e

echo "========================================"
echo "EdTech Micro-Frontend Platform Startup"
echo "========================================"

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() { echo -e "${GREEN}[OK]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }

start_service() {
    local name=$1
    local dir=$2
    local cmd=$3
    echo "Starting $name..."
    (cd "$dir" && $cmd > /dev/null 2>&1) &
    sleep 1
}

install_deps() {
    local dir=$1
    local name=$2
    if [ ! -d "$dir/node_modules" ]; then
        echo "Installing dependencies for $name..."
        (cd "$dir" && pnpm install)
    fi
}

echo ""
echo "Step 1: Checking dependencies..."
echo "--------------------------------"
install_deps "$BASE_DIR/platform-shell" "Platform Shell"
install_deps "$BASE_DIR/onboard-domain" "Onboard Domain"
install_deps "$BASE_DIR/create-domain" "Create Domain"
install_deps "$BASE_DIR/delivery-domain" "Delivery Domain"
install_deps "$BASE_DIR/reporting-domain" "Reporting Domain"

echo ""
echo "Step 2: Starting APIs..."
echo "------------------------"
start_service "Onboard API (port 4001)" "$BASE_DIR/onboard-domain/apps/onboard-api" "pnpm dev"
start_service "Create API (port 4002)" "$BASE_DIR/create-domain/apps/create-api" "pnpm dev"
start_service "Delivery API (port 4003)" "$BASE_DIR/delivery-domain/apps/delivery-api" "pnpm dev"
start_service "Reporting API (port 4004)" "$BASE_DIR/reporting-domain/apps/reporting-api" "pnpm dev"

sleep 3

for port in 4001 4002 4003 4004; do
    if curl -s "http://localhost:$port/health" > /dev/null 2>&1; then
        print_status "API on port $port is running"
    else
        print_warning "API on port $port may not be ready yet"
    fi
done

echo ""
echo "Step 3: Starting MFEs (webpack dev servers)..."
echo "-----------------------------------------------"
start_service "Onboard MFE (port 3001)" "$BASE_DIR/onboard-domain/apps/onboard-mfe" "pnpm dev"
start_service "Create MFE (port 3002)" "$BASE_DIR/create-domain/apps/create-mfe" "pnpm dev"
start_service "Delivery MFE (port 3003)" "$BASE_DIR/delivery-domain/apps/delivery-mfe" "pnpm dev"
start_service "Reporting MFE (port 3004)" "$BASE_DIR/reporting-domain/apps/reporting-mfe" "pnpm dev"

sleep 5

for port in 3001 3002 3003 3004; do
    if curl -s "http://localhost:$port/remoteEntry.js" > /dev/null 2>&1; then
        print_status "MFE remoteEntry.js accessible on port $port"
    else
        print_warning "MFE on port $port may not be ready yet"
    fi
done

echo ""
echo "Step 4: Starting Shell..."
echo "-------------------------"
start_service "Platform Shell (port 3000)" "$BASE_DIR/platform-shell/apps/shell" "pnpm dev"

echo ""
echo "========================================"
echo "All services started!"
echo "========================================"
echo ""
echo "Access the platform at: http://localhost:3000"
echo ""
echo "Demo accounts:"
echo "  - Admin:   admin@school.edu / admin123"
echo "  - Teacher: teacher@school.edu / teacher123"
echo "  - Student: student@school.edu / student123"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

wait
