
import http from 'k6/http';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// ======================================================
// CONFIGURATION
// ======================================================

const URL = 'http://gen-bi-qa.internal.netomi.com/mcp/query';

const EXPECTED_VALUE = 88;

const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');
const rateLimitedRequests = new Counter('rate_limited_requests');
const responseTime = new Trend('api_response_time');

// ======================================================
// K6 OPTIONS
// ======================================================

export const options = {
    scenarios: {
    rate_limit_test: {
        executor: 'constant-arrival-rate',
        rate: 30,
        timeUnit: '1m',
        duration: '5m',
        preAllocatedVUs: 10,
        maxVUs: 50,
    },
},
    thresholds: {
        dropped_iterations: ['count==0'],
    },
};

// ======================================================
// HEADERS - EXACT LATEST CURL HEADERS
// ======================================================

const HEADERS = {
    'Accept': '*/*',
    'Accept-Language': 'en-IN,en-GB;q=0.9,en;q=0.8,en-US;q=0.7',
    'Connection': 'keep-alive',
    'Content-Type': 'application/json',
    'Cookie': '_ga=GA1.1.1104150703.1784623022; _ga_ER15TD8LK8=GS2.1.s1784623022$o1$g0$t1784623024$j58$l0$h0; ajs_user_id=vijit@netomi.com; ajs_anonymous_id=703c19d5-5e14-4c8a-8728-03189b1205ff',
    'Origin': 'http://gen-bi-qa.internal.netomi.com',
    'Referer': 'http://gen-bi-qa.internal.netomi.com/mcp_whisperer_dialogue',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0',
};

// ======================================================
// EXACT LATEST CURL PAYLOAD
// ======================================================

const PAYLOAD = JSON.stringify({
    bot_id: '9e883f75-aef6-4b10-988e-227141611635',
    user_query: 'what was the containment rate between april 1 to may 31',
    user_id: 'mcp-test-qz7mzqtzoyn',
    env: 'Theme_Test_1',
    timezone: 'Asia/Calcutta'
});

// ======================================================
// API EXECUTION
// ======================================================

export default function () {

    const response = http.post(URL, PAYLOAD, {
        headers: HEADERS,
        timeout: '120s',
        insecureSkipTLSVerify: true,
    });

    responseTime.add(response.timings.duration);

    const responseBody = response.body || '';

    let responseData = null;
    let actualValue = 'NOT FOUND';
    let isValid = false;

    // ==================================================
    // RESPONSE VALIDATION
    // Expected: HTTP 200 + success + rows[0][0] = 88
    // ==================================================

    try {

        responseData = JSON.parse(responseBody);

        const rows = responseData?.rows;

        if (
            Array.isArray(rows) &&
            Array.isArray(rows[0]) &&
            rows[0][0] !== undefined &&
            rows[0][0] !== null
        ) {

            actualValue = Number(rows[0][0]);

            isValid =
                response.status === 200 &&
                responseData?.status === 'success' &&
                Number.isFinite(actualValue) &&
                actualValue === EXPECTED_VALUE;
        }

    } catch (e) {

        isValid = false;
    }

    // ==================================================
    // PASS / FAIL / 429 TRACKING
    // ==================================================

    let result;

    if (response.status === 429) {

        rateLimitedRequests.add(1);
        result = 'RATE LIMITED';

    } else if (isValid) {

        successfulRequests.add(1);
        result = 'PASS';

    } else {

        failedRequests.add(1);
        result = 'FAIL';
    }

    // ==================================================
    // CONSOLE OUTPUT
    // ==================================================

    console.log(
        `HTTP: ${response.status} | ` +
        `TIME: ${response.timings.duration.toFixed(2)} ms | ` +
        `EXPECTED: ${EXPECTED_VALUE} | ` +
        `ACTUAL: ${actualValue} | ` +
        `RESULT: ${result}`
    );

    console.log(`API RESPONSE: ${responseBody}`);

    if (response.status === 429) {
        console.log('RATE LIMIT DETECTED: HTTP 429');
    }

    // ==================================================
    // K6 CHECK
    // ==================================================

    check(response, {
        'Containment value validation': () =>
            response.status === 429 || isValid,
    });
}

// ======================================================
// FINAL SUMMARY
// ======================================================

export function handleSummary(data) {

    const metrics = data.metrics || {};

    const getCount = (name) =>
        metrics[name]?.values?.count ?? 0;

    const getValue = (name, field) =>
        metrics[name]?.values?.[field] ?? 0;

    const total = getCount('http_reqs');

    const passed = getCount('successful_requests');
    const failed = getCount('failed_requests');
    const rateLimited = getCount('rate_limited_requests');

    const avg = getValue('api_response_time', 'avg');
    const min = getValue('api_response_time', 'min');
    const max = getValue('api_response_time', 'max');

    const dropped = getCount('dropped_iterations');

    const passRate = total > 0
        ? ((passed / total) * 100).toFixed(2)
        : '0.00';

    const failRate = total > 0
        ? ((failed / total) * 100).toFixed(2)
        : '0.00';

    const rateLimitRate = total > 0
        ? ((rateLimited / total) * 100).toFixed(2)
        : '0.00';

    const summary = `
================================================
           K6 RATE LIMIT TEST SUMMARY
================================================

Environment             : Theme_Test_1
API                     : MCP Query
HTTP Method             : POST
Target Request Rate     : 30 Requests/Minute
Test Duration           : 5 Minutes
Expected Response       : 88
User ID                 : mcp-test-qz7mzqtzoyn

Total Requests          : ${total}
Successful Requests     : ${passed}
Failed Requests         : ${failed}
HTTP 429 Rate Limited   : ${rateLimited}

PASS / FAIL
------------------------------------------------
Pass Rate               : ${passRate}%
Fail Rate               : ${failRate}%
Rate Limit Percentage   : ${rateLimitRate}%

Response Time
------------------------------------------------
Average                 : ${avg.toFixed(2)} ms
Minimum                 : ${min.toFixed(2)} ms
Maximum                 : ${max.toFixed(2)} ms

Dropped Iterations      : ${dropped}

================================================
`;

    console.log(summary);

    return {
        'ratelimitresults.json': JSON.stringify(data, null, 2),
        'ratelimitresults.txt': summary,
    };
}
