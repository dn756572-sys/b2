#!/bin/bash
echo "=== CÀI ĐẶT NHANH BACKEND SOA ==="

# Tạo package.json cho từng service
cat > package.json << EOF
{
  "name": "food-ordering-soa-backend",
  "scripts": {
    "install-all": "npm install && cd service-discovery && npm install && cd ../api-gateway && npm install && cd ../user-service && npm install && cd ../catalog-service && npm install && cd ../order-service && npm install && cd ../payment-service && npm install && cd ../notification-service && npm install",
    "dev": "concurrently \"npm run dev:discovery\" \"npm run dev:gateway\" \"npm run dev:user\" \"npm run dev:catalog\" \"npm run dev:order\" \"npm run dev:payment\" \"npm run dev:notification\"",
    "dev:discovery": "cd service-discovery && npm run dev",
    "dev:gateway": "cd api-gateway && npm run dev",
    "dev:user": "cd user-service && npm run dev",
    "dev:catalog": "cd catalog-service && npm run dev",
    "dev:order": "cd order-service && npm run dev",
    "dev:payment": "cd payment-service && npm run dev",
    "dev:notification": "cd notification-service && npm run dev"
  },
  "devDependencies": {
    "concurrently": "^8.0.0"
  }
}
EOF

# Cài đặt concurrently
npm install