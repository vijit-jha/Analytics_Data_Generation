
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// ============================================================
// CONFIGURATION
// ============================================================

const URL = 'https://aistudio-qa.netomi.com/api/charts/query/';

const HEADERS = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'en-IN,en-US;q=0.9,en;q=0.8',
    'content-type': 'application/json',
    'Cookie': 'access-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImE2MDE4MTYwLTZlMzMtMTFmMS05OWE1LWNmZGFlZTMyYmQ0NCIsImVtYWlsIjoidmlqaXRAbmV0b21pLmNvbSIsInR5cGUiOiJOT05fU0FMRVMiLCJmaXJzdF9uYW1lIjoidmlqaXQiLCJsYXN0X25hbWUiOiJKaGEiLCJleHAiOjE3OTcyNjEyODMsImlhdCI6MTc5NzI1NDA4M30.4723pGAOHTNqDgC-E3pxIAZxwpxnTOle0xHE2xQ9_TQ',
    'origin': 'https://aistudio-qa.netomi.com',
    'referer': 'https://aistudio-qa.netomi.com/',
    'x-bot-id': 'da5abee0-9ff9-4073-871d-32abca3559fc',
    'x-channel': 'NETOMI_WEB_WIDGET',
    'x-org-id': '1',
    'x-user-id': 'a6018160-6e33-11f1-99a5-cfdaee32bd44'
};

// ============================================================
// COMMON PAYLOAD
// ============================================================

const COMMON = {
    timeRange: {
        start: '2026-12-08T00:00:00.000Z',
        end: '2026-12-14T23:59:59.999Z'
    },
    timeZone: 'Asia/Kolkata',
    env: 'SANDBOX',
    unclassifiedSkillsIds: [
        '851b10de-df26-440e-b8b6-f975fa18791f'
    ],
    selectedUnclassifiedSkillsIds: [],
    widgetFilters: [],
    botIds: [
        'da5abee0-9ff9-4073-871d-32abca3559fc'
    ],
    envs: [],
    botRefIds: [],
    useFilterForBotId: true,
    currentDate: '2026-12-14',
    type: 'query',
    newArchitecture: true,
    removeBusinessToggle: false,
    botName: 'f7d130e7-f5c7-46ac-bad-fb1787f2d8c8',
    enableEngagedConversations: true
};

// ============================================================
// ALL 13 DASHBOARD QUERIES
// ============================================================

const QUERIES = [

    { ...COMMON, id: 'classification-trends-summary' },

    { ...COMMON, id: 'top-business-topic', isAurora: true },

    { ...COMMON, id: 'historical-deflection-distribution_v2' },

    { ...COMMON, id: 'deflection-details_v2' },

    { ...COMMON, id: 'topics-by-handoff', isAurora: true },

    { ...COMMON, id: 'not-enabled-languages', isAurora: true },

    { ...COMMON, id: 'topics-driving-feedback' },

    { ...COMMON, id: 'multi-va-total-conversations', loadTrends: true },

    { ...COMMON, id: 'multi-va-classification-kb-all', loadTrends: true },

    { ...COMMON, id: 'multi-va-deflection-rate', loadTrends: true },

    { ...COMMON, id: 'multi-va-csat-overview', loadTrends: true },

    {
        ...COMMON,
        id: 'multi-va-average-handle-time',
        loadTrends: true,
        useElasticSearch: true
    },

    { ...COMMON, id: 'multi-va-average-turn', loadTrends: true }

];

// ============================================================
// REQUEST BODY - ALL QUERIES IN ONE REQUEST
// ============================================================

const REQUEST_BODY = JSON.stringify({
    queries: QUERIES
});

// ============================================================
// LOAD TEST CONFIGURATION - 500 VUs
// ============================================================

export const options = {
    stages: [
        { duration: '30s', target: 50 },
        { duration: '30s', target: 100 },
        { duration: '30s', target: 200 },
        { duration: '30s', target: 300 },
        { duration: '30s', target: 400 },
        { duration: '2m', target: 500 },
        { duration: '1m', target: 0 }
    ],

    preAllocatedVUs: 500,
    maxVUs: 500,

    gracefulRampDown: '30s'
};

// ============================================================
// METRICS
// ============================================================

const totalRequests = new Counter('total_requests');
const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');
const responseTime = new Trend('response_time');

// ============================================================
// MAIN TEST
// ============================================================

export default function () {

    totalRequests.add(1);

    const res = http.request(
        'QUERY',
        URL,
        REQUEST_BODY,
        {
            headers: HEADERS,
            timeout: '60s'
        }
    );

    responseTime.add(res.timings.duration);

    console.log('\n');
    console.log('##################################################');
    console.log('DASHBOARD API RESPONSE');
    console.log(`HTTP STATUS: ${res.status}`);
    console.log(`RESPONSE TIME: ${res.timings.duration} ms`);
    console.log('##################################################');

    let responseBody;
    let validJson = false;

    try {
        responseBody = res.json();
        validJson = true;
    } catch (error) {
        console.log('Invalid JSON response:');
        console.log(res.body);
    }

    if (validJson) {

        // Print each query response separately.
        // Supports common array response structures.

        let results = null;

        if (Array.isArray(responseBody.data)) {
            results = responseBody.data;
        } else if (Array.isArray(responseBody.results)) {
            results = responseBody.results;
        } else if (Array.isArray(responseBody)) {
            results = responseBody;
        }

        if (results !== null) {

            results.forEach((item, index) => {

                console.log('\n--------------------------------------------');
                console.log(`QUERY ${index + 1}: ${QUERIES[index]?.id || 'Unknown'}`);
                console.log('--------------------------------------------');

                console.log(JSON.stringify(item, null, 2));

            });

        } else {

            // Print full response if API uses another structure.

            console.log('\nComplete API Response:');
            console.log(JSON.stringify(responseBody, null, 2));

        }

    }

    const passed = check(res, {

        'HTTP status is 2xx': r =>
            r.status >= 200 && r.status < 300,

        'Valid JSON response': () =>
            validJson

    });

    if (passed) {
        successfulRequests.add(1);
    } else {
        failedRequests.add(1);
        console.log(`REQUEST FAILED: ${res.status}`);
    }

    sleep(1);
}

// ============================================================
// FINAL CONSOLE SUMMARY
// ============================================================

export function handleSummary(data) {

    const m = data.metrics.response_time.values;

    const total = data.metrics.total_requests.values.count || 0;
    const success = data.metrics.successful_requests.values.count || 0;
    const failed = data.metrics.failed_requests.values.count || 0;

    return {
        stdout: `

====================================================
          K6 DASHBOARD LOAD TEST SUMMARY
====================================================

Environment             : SANDBOX
HTTP Method             : QUERY
Total Queries           : ${QUERIES.length}
Maximum VUs             : 500

Total Requests          : ${total}
Successful Requests     : ${success}
Failed Requests         : ${failed}

Success Rate            : ${total ? (success / total * 100).toFixed(2) : 0}%
Failure Rate            : ${total ? (failed / total * 100).toFixed(2) : 0}%

--------------- RESPONSE TIME ---------------------

Average                 : ${(m.avg || 0).toFixed(2)} ms
Minimum                 : ${(m.min || 0).toFixed(2)} ms
Maximum                 : ${(m.max || 0).toFixed(2)} ms
Median                  : ${(m.med || 0).toFixed(2)} ms
P90                     : ${(m['p(90)'] || 0).toFixed(2)} ms
P95                     : ${(m['p(95)'] || 0).toFixed(2)} ms
P99                     : ${(m['p(99)'] || 0).toFixed(2)} ms

====================================================
                 TEST COMPLETED
====================================================
`
    };
}
