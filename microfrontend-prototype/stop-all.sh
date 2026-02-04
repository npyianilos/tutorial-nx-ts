#!/bin/bash

# Stop all EdTech services
echo "🛑 Stopping all EdTech services..."

# Kill processes on the specific ports
for port in 3000 3001 3002 3003 4001 4002 4003; do
    pid=$(lsof -ti :$port 2>/dev/null)
    if [ -n "$pid" ]; then
        echo "Stopping process on port $port (PID: $pid)"
        kill -9 $pid 2>/dev/null
    fi
done

echo "✅ All services stopped"
