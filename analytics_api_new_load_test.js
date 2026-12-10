
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// ============================================================
// CONFIGURATION
// ============================================================

const URL = 'https://aistudio-qa.netomi.com/api/charts/query/';

const HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-IN,en-GB;q=0.9,en;q=0.8,en-US;q=0.7',
    'Content-Type': 'application/json',
    'Origin': 'https://aistudio-qa.netomi.com',
    'Referer': 'https://aistudio-qa.netomi.com/',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0',
    'x-bot-id': '007fe123-9823-4f4e-b523-ede5b1233178',
    'x-channel': 'NETOMI_WEB_WIDGET',
    'x-org-id': '1',
    'x-user-id': 'a6018160-6e33-11f1-99a5-cfdaee32bd44',
    Cookie: '_hjDonePolls=761880; _hjSessionUser_2633221=eyJpZCI6IjNjM2E0OTJjLTI0MWEtNTg4Zi1hODA5LTNjN2Y5YzAzZThhNyIsImNyZWF0ZWQiOjE3ODMzNDc3MDMxODcsImV4aXN0aW5nIjp0cnVlfQ==; net_userId=ac2ec3f4-ef16-4fdb-9df2-b7c159aa7ecc; _hjSessionUser_2635646=eyJpZCI6IjFmNTEwZjdmLWNlYjQtNTE1MS1hMGMxLTBhMDQ1ODVmNzhjYSIsImNyZWF0ZWQiOjE3ODM1OTYyNzI1MDQsImV4aXN0aW5nIjp0cnVlfQ==; _ga=GA1.1.1104150703.1784623022; _ga_ER15TD8LK8=GS2.1.s1784623022$o1$g0$t1784623024$j58$l0$h0; _dd_s_v2=aid=2af77c4a-2083-40e6-8c6b-6786416d4bc2&id=aba97556-e7ea-4608-bc9b-1da858f96ebd&created=1791258990794&expire=1791265783392&c=0; ajs_user_id=vijit@netomi.com; ajs_anonymous_id=703c19d5-5e14-4c8a-8728-03189b1205ff; ADRUM=s=1796710609407&r=https%3A%2F%2Faistudio-qa.netomi.com%2Fai-agent%2Fmonitor%2Finsights%2Fanalytics%2Fkpi-summary%3F0; access-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImE2MDE4MTYwLTZlMzMtMTFmMS05OWE1LWNmZGFlZTMyYmQ0NCIsImVtYWlsIjoidmlqaXRAbmV0b21pLmNvbSIsInR5cGUiOiJOT05fU0FMRVMiLCJmaXJzdF9uYW1lIjoidmlqaXQiLCJsYXN0X25hbWUiOiJKaGEiLCJleHAiOjE3OTY3MjM3MTUsImlhdCI6MTc5NjcxNjUxNX0.7AhsmiiX1F_4Nj-rwc2j7IIw39yB0QnlU0lbTw13_zM',
};

// ============================================================
// COMMON QUERY PAYLOAD
// ============================================================

const COMMON_PAYLOAD = {
    timeRange: {
        start: '2026-12-02T00:00:00.000Z',
        end: '2026-12-08T23:59:59.999Z'
    },
    timeZone: 'Asia/Kolkata',
    env: 'LIVE',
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
    currentDate: '2026-12-08',
    type: 'query',
    removeBusinessToggle: false,
    botName: '6dace650-124e-46ed-9746-8f6f000c5af4',
    enableEngagedConversations: true
};

// ============================================================
// CREATE QUERY
// ============================================================

function createPayload(id, extraFields = {}) {
    return {
        ...COMMON_PAYLOAD,
        id,
        ...extraFields
    };
}

// ============================================================
// ALL 13 DASHBOARD QUERIES
// ============================================================

const QUERIES = [
    createPayload('top-failing-tools', {
        isAurora: true,
        bypassStore: true
    }),

    createPayload('playbook-count', {
        isAurora: true,
        newArchitecture: true
    }),

    createPayload('top-action-distribution', {
        isAurora: true
    }),

    createPayload('historical-deflection-distribution_v2'),

    createPayload('deflection-details_v2', {
        newArchitecture: true
    }),

    createPayload('conversation-theme-distribution', {
        isAurora: true,
        newArchitecture: true
    }),

    createPayload('conversation-theme-data', {
        isAurora: true
    }),

    createPayload('classification-kb-all', {
        loadTrends: true
    }),

    createPayload('deflection-rate', {
        loadTrends: true
    }),

    createPayload('csat-overview', {
        loadTrends: true
    }),

    createPayload('average-handle-time', {
        loadTrends: true,
        useElasticSearch: true
    }),

    createPayload('average-turn', {
        loadTrends: true
    }),

    {
        timeRange: {
            startDate: '2026-12-02T00:00:00.000Z',
            endDate: '2026-12-08T23:59:59.999Z'
        },
        env: 'LIVE',
        id: 'no-data-banner-kpi',
        botName: '6dace650-124e-46ed-9746-8f6f000c5af4',
        enableEngagedConversations: true
    }
];

// ============================================================
// SINGLE API REQUEST BODY
// ============================================================

const REQUEST_BODY = {
    queries: QUERIES
};

// ============================================================
// LOAD TEST CONFIGURATION
// ============================================================

export const options = {
    scenarios: {
        dashboard_load: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '30s', target: 50 },
                { duration: '30s', target: 100 },
                { duration: '30s', target: 200 },
                { duration: '30s', target: 300 },
                { duration: '30s', target: 400 },
                { duration: '2m', target: 500 },
                { duration: '1m', target: 0 }
            ],
            gracefulRampDown: '30s'
        }
    },

    batchPerHost: 13,

    thresholds: {
        dropped_iterations: ['count==0'],
        http_req_failed: ['rate<0.05'],
        http_req_duration: ['p(95)<3000', 'p(99)<5000'],
        checks: ['rate>0.95'],
        dashboard_duration: ['p(95)<5000', 'p(99)<8000']
    }
};

// ============================================================
// API METRICS
// ============================================================

const apiRequests = new Counter('dashboard_api_requests');
const apiSuccesses = new Counter('dashboard_api_successes');
const apiFailures = new Counter('dashboard_api_failures');
const apiDuration = new Trend('dashboard_api_duration');

// ============================================================
// DASHBOARD METRICS
// ============================================================

const dashboardLoads = new Counter('dashboard_loads');
const dashboardSuccesses = new Counter('dashboard_successes');
const dashboardFailures = new Counter('dashboard_failures');
const dashboardDuration = new Trend('dashboard_duration');

// ============================================================
// DASHBOARD LOAD
// ONE VU ITERATION = ONE HTTP REQUEST = 13 QUERIES
// ============================================================

export default function () {

    const dashboardStart = Date.now();

    dashboardLoads.add(1);
    apiRequests.add(1);

    let dashboardPassed = false;

    try {

        const response = http.request(
            'QUERY',
            URL,
            JSON.stringify(REQUEST_BODY),
            {
                headers: HEADERS,
                timeout: '60s',
                tags: {
                    api: 'dashboard-query-batch'
                }
            }
        );

        apiDuration.add(response.timings.duration);

        let validJson = false;
        let apiSuccess = false;

        try {

            const body = response.json();

            validJson = true;

            apiSuccess =
                response.status >= 200 &&
                response.status < 300 &&
                body.statusCode === 'SUCCESS';

        } catch (error) {

            validJson = false;
        }

        dashboardPassed = check(response, {

            'Dashboard API: HTTP status is 2xx': (r) =>
                r.status >= 200 && r.status < 300,

            'Dashboard API: Valid JSON response': () =>
                validJson,

            'Dashboard API: Status SUCCESS': () =>
                apiSuccess

        });

        if (dashboardPassed && apiSuccess) {

            apiSuccesses.add(1);

        } else {

            apiFailures.add(1);
            dashboardPassed = false;
        }

    } catch (error) {

        apiFailures.add(1);
        dashboardPassed = false;
    }

    dashboardDuration.add(Date.now() - dashboardStart);

    if (dashboardPassed) {

        dashboardSuccesses.add(1);

    } else {

        dashboardFailures.add(1);
    }

    sleep(1);
}

// ============================================================
// FINAL API SUMMARY - SEPARATE FILE
// ============================================================

export function handleSummary(data) {

    const getCount = (metricName) => {
        return data.metrics[metricName]?.values?.count || 0;
    };

    const apiMetric =
        data.metrics['dashboard_api_duration']?.values || {};

    const report = {

        testSummary: {

            totalApis: 1,

            totalQueriesPerRequest: QUERIES.length,

            totalDashboardLoads: getCount('dashboard_loads'),

            successfulDashboardLoads: getCount(
                'dashboard_successes'
            ),

            failedDashboardLoads: getCount(
                'dashboard_failures'
            ),

            totalRequests: getCount('dashboard_api_requests'),

            totalSuccesses: getCount('dashboard_api_successes'),

            totalFailures: getCount('dashboard_api_failures')

        },

        apiResults: {

            api: 'dashboard-query-batch',

            totalQueriesPerRequest: QUERIES.length,

            totalRequests: getCount('dashboard_api_requests'),

            successfulRequests: getCount('dashboard_api_successes'),

            failedRequests: getCount('dashboard_api_failures'),

            avgResponseTimeMs: Number(
                (apiMetric.avg || 0).toFixed(2)
            ),

            minResponseTimeMs: Number(
                (apiMetric.min || 0).toFixed(2)
            ),

            maxResponseTimeMs: Number(
                (apiMetric.max || 0).toFixed(2)
            ),

            p95ResponseTimeMs: Number(
                (apiMetric['p(95)'] || 0).toFixed(2)
            ),

            p99ResponseTimeMs: Number(
                (apiMetric['p(99)'] || 0).toFixed(2)
            )
        }
    };

    const consoleOutput = [

        '\n========== K6 DASHBOARD API LOAD TEST SUMMARY ==========',

        `Total APIs: ${report.testSummary.totalApis}`,

        `Queries Per Request: ${QUERIES.length}`,

        `Dashboard Loads: ${report.testSummary.totalDashboardLoads}`,

        `Successful Dashboards: ${report.testSummary.successfulDashboardLoads}`,

        `Failed Dashboards: ${report.testSummary.failedDashboardLoads}`,

        `Total API Requests: ${report.testSummary.totalRequests}`,

        `Total API Successes: ${report.testSummary.totalSuccesses}`,

        `Total API Failures: ${report.testSummary.totalFailures}`,

        '',

        'API | Total | Success | Failed | Avg(ms) | P95(ms) | P99(ms)',

        `${report.apiResults.api} | ${report.apiResults.totalRequests} | ${report.apiResults.successfulRequests} | ${report.apiResults.failedRequests} | ${report.apiResults.avgResponseTimeMs} | ${report.apiResults.p95ResponseTimeMs} | ${report.apiResults.p99ResponseTimeMs}`,

        '==========================================================\n'

    ].join('\n');

    return {

        'dashboard_api_summary.json': JSON.stringify(report, null, 2),

        stdout: consoleOutput

    };
}
