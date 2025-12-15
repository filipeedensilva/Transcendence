#!/bin/bash

echo "🔒 Testing API Security"
echo "======================="
echo ""

# Test 1: Origin/Referer Validation - No headers
echo "Test 1: POST without Origin/Referer headers (should fail)"
curl -k -X POST https://localhost:1025/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"polly", "email":"test@teste.com"}' \
  2>/dev/null
echo ""
echo ""

# Test 2: Origin/Referer Validation - Wrong origin
echo "Test 2: POST with wrong Origin header (should fail)"
curl -k -X POST https://localhost:1025/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: https://evil.com" \
  -d '{"username":"polly2", "email":"test2@teste.com"}' \
  2>/dev/null
echo ""
echo ""

# Test 3: Origin/Referer Validation - Correct origin
echo "Test 3: POST with correct Origin header (should succeed)"
curl -k -X POST https://localhost:1025/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: https://localhost:1025 -d '{"username":"polly3", "email":"test3@teste.com"}' \
  2>/dev/null
echo ""
echo ""

# Test 4: GET request (should always work)
echo "Test 4: GET requests (should always work)"
curl -k https://localhost:1025/api/tournaments 2>/dev/null
echo ""
echo ""
curl -k https://localhost:1025/api/users 2>/dev/null
echo ""
echo ""

# Test 5: Rate Limiting
echo "Test 5: Rate Limiting (sending 110 requests)"
for i in {1..110}; do
  response=$(curl -k -s -o /dev/null -w "%{http_code}" https://localhost:1025/api/tournaments)
  if [ $i -eq 1 ] || [ $i -eq 100 ] || [ $i -eq 101 ] || [ $i -eq 110 ]; then
    echo "Request $i: HTTP $response"
  fi
done
echo ""

echo "======================="
echo "✅ Security tests complete"
