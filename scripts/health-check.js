#!/usr/bin/env node

/**
 * Health check script for Darely app
 * Usage: node scripts/health-check.js [backend-url]
 */

const https = require('https');
const http = require('http');

const BACKEND_URL = process.argv[2] || 'http://localhost:5000';
const TIMEOUT = 5000; // 5 seconds

async function checkEndpoint(url, expectedStatus = 200) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const timeout = setTimeout(() => {
      reject(new Error(`Timeout after ${TIMEOUT}ms`));
    }, TIMEOUT);

    const req = client.get(url, (res) => {
      clearTimeout(timeout);
      resolve({
        status: res.statusCode,
        success: res.statusCode === expectedStatus
      });
    });

    req.on('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
}

async function runHealthCheck() {
  console.log('🏥 Darely Health Check');
  console.log('='.repeat(50));
  console.log(`Backend URL: ${BACKEND_URL}`);
  console.log('');

  const checks = [
    {
      name: 'Backend Health',
      url: `${BACKEND_URL}/health`,
      expectedStatus: 200
    },
    {
      name: 'API Ping',
      url: `${BACKEND_URL}/api/ping`,
      expectedStatus: 200
    }
  ];

  let allPassed = true;

  for (const check of checks) {
    process.stdout.write(`${check.name}... `);
    
    try {
      const result = await checkEndpoint(check.url, check.expectedStatus);
      
      if (result.success) {
        console.log('✅ PASS');
      } else {
        console.log(`❌ FAIL (Status: ${result.status})`);
        allPassed = false;
      }
    } catch (error) {
      console.log(`❌ FAIL (${error.message})`);
      allPassed = false;
    }
  }

  console.log('');
  console.log('='.repeat(50));
  
  if (allPassed) {
    console.log('🎉 All health checks passed!');
    process.exit(0);
  } else {
    console.log('💥 Some health checks failed!');
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled error:', error.message);
  process.exit(1);
});

// Run the health check
runHealthCheck();