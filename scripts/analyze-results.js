const fs = require('fs');
const path = require('path');

/**
 * Analyzes the summary-export file from k6 and generates a Health Report.
 */

const SUMMARY_FILE = path.join(process.cwd(), 'load-test-summary.json');

function analyze() {
  console.log('\n--- 📊 Load Test Health Analysis ---');

  if (!fs.existsSync(SUMMARY_FILE)) {
    console.error(`❌ Error: Summary file not found at ${SUMMARY_FILE}`);
    console.log('Ensure you run k6 first: npm run test:load');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(SUMMARY_FILE, 'utf8'));
  const metrics = data.metrics;

  const p95Latency = metrics.http_req_duration.values['p(95)'];
  const avgLatency = metrics.http_req_duration.values.avg;
  const errorRate = metrics.http_req_failed.values.rate * 100;
  const totalRequests = metrics.http_reqs.values.count;

  const latencyThreshold = 600;
  const errorThreshold = 1.0;

  const latencyOk = p95Latency < latencyThreshold;
  const errorsOk = errorRate < errorThreshold;

  console.log(`Total Requests:    ${totalRequests}`);
  console.log(`Average Latency:   ${avgLatency.toFixed(2)}ms`);
  console.log(`P95 Latency:       ${p95Latency.toFixed(2)}ms [${latencyOk ? 'PASS' : 'FAIL'} (Threshold: <${latencyThreshold}ms)]`);
  console.log(`Error Rate:        ${errorRate.toFixed(2)}% [${errorsOk ? 'PASS' : 'FAIL'} (Threshold: <${errorThreshold}%)]`);

  console.log('\n--- Final Verdict ---');
  if (latencyOk && errorsOk) {
    console.log('✅ SYSTEM HEALTHY: All performance thresholds met under 300 VU load.');
  } else {
    console.log('❌ SYSTEM UNHEALTHY: One or more performance thresholds failed.');
    process.exit(1);
  }
}

analyze();
