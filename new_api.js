
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// ============================================================
// CONFIGURATION
// ============================================================

const URL = 'https://aistudio-qa.netomi.com/api/charts/query/';

const HEADERS = {
    'accept': 'application/json, text/plain, */*',
    'accept-language': 'en-IN,en-GB;q=0.9,en;q=0.8,en-US;q=0.7',
    'content-type': 'application/json',
    'Cookie': '_hjDonePolls=761880; _hjSessionUser_2633221=eyJpZCI6IjNjM2E0OTJjLTI0MWEtNTg4Zi1hODA5LTNjN2Y5YzAzZThhNyIsImNyZWF0ZWQiOjE3ODMzNDc3MDMxODcsImV4aXN0aW5nIjp0cnVlfQ==; net_userId=ac2ec3f4-ef16-4fdb-9df2-b7c159aa7ecc; _hjSessionUser_2635646=eyJpZCI6IjFmNTEwZjdmLWNlYjQtNTE1MS1hMGMxLTBhMDQ1ODVmNzhjYSIsImNyZWF0ZWQiOjE3ODM1OTYyNzI1MDQsImV4aXN0aW5nIjp0cnVlfQ==; _ga=GA1.1.1104150703.1784623022; _ga_ER15TD8LK8=GS2.1.s1784623022$o1$g0$t1784623024$j58$l0$h0; _dd_s_v2=aid=2af77c4a-2083-40e6-8c6b-6786416d4bc2&id=aba97556-e7ea-4608-bc9b-1da858f96ebd&created=1791258990794&expire=1791265783392&c=0; ajs_user_id=vijit@netomi.com; ajs_anonymous_id=703c19d5-5e14-4c8a-8728-03189b1205ff; net_calloutBubbleGreetingsTriggered=false; access-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImE2MDE4MTYwLTZlMzMtMTFmMS05OWE1LWNmZGFlZTMyYmQ0NCIsImVtYWlsIjoidmlqaXRAbmV0b21pLmNvbSIsInR5cGUiOiJOT05fU0FMRVMiLCJmaXJzdF9uYW1lIjoidmlqaXQiLCJsYXN0X25hbWUiOiJKaGEiLCJleHAiOjE3OTczMzY0MzIsImlhdCI6MTc5NzMyOTIzMn0.ny-ReCv4fpeCevN85ptcdL3eWFX0Sdy5xPOWiWInISk; net_conversationInitiated=false',
    'origin': 'https://aistudio-qa.netomi.com',
    'priority': 'u=1, i',
    'referer': 'https://aistudio-qa.netomi.com/',
    'sec-ch-ua': '"Microsoft Edge";v="159", "Not/A)Brand";v="8", "Chromium";v="159"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"macOS"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0',
    'x-bot-id': '007fe123-9823-4f4e-b523-ede5b1233178',
    'x-channel': 'NETOMI_WEB_WIDGET',
    'x-org-id': '1',
    'x-user-id': 'a6018160-6e33-11f1-99a5-cfdaee32bd44'
};

// ============================================================
// COMMON PAYLOAD
// ============================================================

const COMMON = {
    timeRange: {
        start: '2026-10-17T00:00:00.000Z',
        end: '2026-12-15T23:59:59.999Z'
    },
    timeZone: 'Asia/Kolkata',
    env: 'SANDBOX',
    loadTrends: false,
    unclassifiedSkillsIds: [
        'e79e19cd-3938-496b-9dd1-91347e508fa6'
    ],
    selectedUnclassifiedSkillsIds: [],
    widgetFilters: [],
    botIds: [
        '007fe123-9823-4f4e-b523-ede5b1233178'
    ],
    envs: [],
    botRefIds: [],
    useFilterForBotId: false,
    currentDate: '2026-12-15',
    type: 'query',
    removeBusinessToggle: false,
    botName: 'a21d4252-7396-4784-81f0-1d0bb4bba8e7',
    enableEngagedConversations: true
};

// ============================================================
// ALL 13 DASHBOARD QUERIES
// ============================================================

const QUERIES = [

    { ...COMMON, id: 'top-failing-tools', isAurora: true },

    { ...COMMON, id: 'playbook-count', isAurora: true, newArchitecture: true },

    { ...COMMON, id: 'top-action-distribution', isAurora: true },

    { ...COMMON, id: 'historical-deflection-distribution_v2' },

    { ...COMMON, id: 'deflection-details_v2', newArchitecture: true },

    { ...COMMON, id: 'conversation-theme-distribution', isAurora: true, newArchitecture: true },

    { ...COMMON, id: 'conversation-theme-data', isAurora: true },

    { ...COMMON, id: 'classification-kb-all' },

    { ...COMMON, id: 'deflection-rate' },

    { ...COMMON, id: 'csat-overview' },

    {
        ...COMMON,
        id: 'average-handle-time',
        useElasticSearch: true
    },

    { ...COMMON, id: 'average-turn' }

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
