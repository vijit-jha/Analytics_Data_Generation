
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// ============================================================
// CONFIGURATION
// ============================================================

const URL = 'https://aistudio-qa.netomi.com/api/charts/query/';

const COOKIES = {
    '_hjDonePolls': '761880',

    '_hjSessionUser_2633221': 'eyJpZCI6IjNjM2E0OTJjLTI0MWEtNTg4Zi1hODA5LTNjN2Y5YzAzZThhNyIsImNyZWF0ZWQiOjE3ODMzNDc3MDMxODcsImV4aXN0aW5nIjp0cnVlfQ==',

    'net_userId': 'ac2ec3f4-ef16-4fdb-9df2-b7c159aa7ecc',

    '_hjSessionUser_2635646': 'eyJpZCI6IjFmNTEwZjdmLWNlYjQtNTE1MS1hMGMxLTBhMDQ1ODVmNzhjYSIsImNyZWF0ZWQiOjE3ODM1OTYyNzI1MDQsImV4aXN0aW5nIjp0cnVlfQ==',

    '_ga': 'GA1.1.1104150703.1784623022',

    '_ga_ER15TD8LK8': 'GS2.1.s1784623022$o1$g0$t1784623024$j58$l0$h0',

    '_dd_s_v2': 'aid=2af77c4a-2083-40e6-8c6b-6786416d4bc2&id=aba97556-e7ea-4608-bc9b-1da858f96ebd&created=1791258990794&expire=1791265783392&c=0',

    'ajs_user_id': 'vijit@netomi.com',

    'ajs_anonymous_id': '703c19d5-5e14-4c8a-8728-03189b1205ff',

    'ADRUM': 's=1796710609407&r=https%3A%2F%2Faistudio-qa.netomi.com%2Fai-agent%2Fmonitor%2Finsights%2Fanalytics%2Fkpi-summary%3F0',

    'domain-config': 'netomi.com',

    'access-token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImE2MDE4MTYwLTZlMzMtMTFmMS05OWE1LWNmZGFlZTMyYmQ0NCIsImVtYWlsIjoidmlqaXRAbmV0b21pLmNvbSIsInR5cGUiOiJOT05fU0FMRVMiLCJmaXJzdF9uYW1lIjoidmlqaXQiLCJsYXN0X25hbWUiOiJKaGEiLCJleHAiOjE3OTY3MjM3MTUsImlhdCI6MTc5NjcxNjUxNX0.7AhsmiiX1F_4Nj-rwc2j7IIw39yB0QnlU0lbTw13_zM'
};

const HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Content-Type': 'application/json',
    'Origin': 'https://aistudio-qa.netomi.com',
    'Referer': 'https://aistudio-qa.netomi.com/',
    'User-Agent': 'Mozilla/5.0',
    'x-bot-id': '007fe123-9823-4f4e-b523-ede5b1233178',
    'x-channel': 'NETOMI_WEB_WIDGET',
    'x-org-id': '1',
    'x-user-id': 'a6018160-6e33-11f1-99a5-cfdaee32bd44'
};

// ============================================================
// COMMON PAYLOAD
// ============================================================

const COMMON_PAYLOAD = {
    botId: '007fe123-9823-4f4e-b523-ede5b1233178',
    userId: 'a6018160-6e33-11f1-99a5-cfdaee32bd44',
    botName: '6dace650-124e-46ed-9746-8f6f000c5af4',
    unclassifiedSkillId: 'e79e19cd-3938-496b-9dd1-91347e508fa6',
    env: 'LIVE',
    timezone: 'Asia/Kolkata',
    startDate: '2026-12-02T00:00:00.000Z',
    endDate: '2026-12-08T23:59:59.999Z',

    timeRange: {
        start: '2026-12-02T00:00:00.000Z',
        end: '2026-12-08T23:59:59.999Z'
    },

    currentDate: '2026-12-08'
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
// API PAYLOAD CREATION
// ============================================================

function createPayload(id, extraFields = {}) {
    return {
        ...COMMON_PAYLOAD,
        id,
        type: 'query',
        ...extraFields
    };
}

// ============================================================
// ALL 13 API REQUESTS
// ============================================================

const API_REQUESTS = [
    {
        name: 'top-failing-tools',
        payload: createPayload('top-failing-tools', {
            isAurora: true,
            bypassStore: true
        })
    },
    {
        name: 'playbook-count',
        payload: createPayload('playbook-count', {
            isAurora: true,
            newArchitecture: true
        })
    },
    {
        name: 'top-action-distribution',
        payload: createPayload('top-action-distribution', {
            isAurora: true
        })
    },
    {
        name: 'historical-deflection-distribution_v2',
        payload: createPayload('historical-deflection-distribution_v2', {
            isAurora: true
        })
    },
    {
        name: 'deflection-details_v2',
        payload: createPayload('deflection-details_v2', {
            newArchitecture: true
        })
    },
    {
        name: 'conversation-theme-distribution',
        payload: createPayload('conversation-theme-distribution', {
            isAurora: true,
            newArchitecture: true
        })
    },
    {
        name: 'conversation-theme-data',
        payload: createPayload('conversation-theme-data', {
            isAurora: true
        })
    },
    {
        name: 'classification-kb-all',
        payload: createPayload('classification-kb-all', {
            loadTrends: true
        })
    },
    {
        name: 'deflection-rate',
        payload: createPayload('deflection-rate', {
            loadTrends: true
        })
    },
    {
        name: 'csat-overview',
        payload: createPayload('csat-overview', {
            loadTrends: true
        })
    },
    {
        name: 'average-handle-time',
        payload: createPayload('average-handle-time', {
            loadTrends: true,
            useElasticSearch: true
        })
    },
    {
        name: 'average-turn',
        payload: createPayload('average-turn', {
            loadTrends: true
        })
    },
    {
        name: 'no-data-banner-kpi',
        payload: {
            timeRange: {
                startDate: '2026-12-02T00:00:00.000Z',
                endDate: '2026-12-08T23:59:59.999Z'
            },
            env: 'LIVE',
            id: 'no-data-banner-kpi',
            botName: '6dace650-124e-46ed-9746-8f6f000c5af4',
            enableEngagedConversations: true
        }
    }
];

// ============================================================
// INDIVIDUAL API METRICS
// ============================================================

const individualApiMetrics = {};

API_REQUESTS.forEach((api) => {

    const metricName = api.name.replace(/[^a-zA-Z0-9]/g, '_');

    individualApiMetrics[api.name] = {
        requests: new Counter(`api_${metricName}_requests`),
        successes: new Counter(`api_${metricName}_successes`),
        failures: new Counter(`api_${metricName}_failures`),
        duration: new Trend(`api_${metricName}_duration`)
    };
});

// ============================================================
// DASHBOARD METRICS
// ============================================================

const dashboardLoads = new Counter('dashboard_loads');
const dashboardSuccesses = new Counter('dashboard_successes');
const dashboardFailures = new Counter('dashboard_failures');
const dashboardDuration = new Trend('dashboard_duration');

// ============================================================
// DASHBOARD LOAD
// ONE VU ITERATION = ONE DASHBOARD LOAD = 13 API REQUESTS
// ============================================================

export default function () {

    const dashboardStart = Date.now();

    dashboardLoads.add(1);

    const requests = API_REQUESTS.map((api) => ({

        method: 'QUERY',
        url: URL,
        body: JSON.stringify(api.payload),

        params: {
            headers: HEADERS,
            cookies: COOKIES,
            timeout: '60s',

            tags: {
                api: api.name
            }
        }
    }));

    let dashboardPassed = true;

    try {

        const responses = http.batch(requests);

        responses.forEach((response, index) => {

            const api = API_REQUESTS[index];
            const metrics = individualApiMetrics[api.name];

            metrics.requests.add(1);

            metrics.duration.add(
                response.timings.duration
            );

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

            const passed = check(response, {

                [`${api.name}: HTTP status is 2xx`]: (r) =>
                    r.status >= 200 && r.status < 300,

                [`${api.name}: Valid JSON response`]: () =>
                    validJson,

                [`${api.name}: API status SUCCESS`]: () =>
                    apiSuccess

            });

            if (passed && apiSuccess) {

                metrics.successes.add(1);

            } else {

                metrics.failures.add(1);

                dashboardPassed = false;
            }
        });

        if (responses.length !== API_REQUESTS.length) {
            dashboardPassed = false;
        }

    } catch (error) {

        dashboardPassed = false;

        API_REQUESTS.forEach((api) => {

            const metrics = individualApiMetrics[api.name];

            metrics.requests.add(1);
            metrics.failures.add(1);

        });
    }

    dashboardDuration.add(
        Date.now() - dashboardStart
    );

    if (dashboardPassed) {

        dashboardSuccesses.add(1);

    } else {

        dashboardFailures.add(1);
    }

    sleep(1);
}

// ============================================================
// FINAL INDIVIDUAL API SUMMARY
// ============================================================

export function handleSummary(data) {

    const getCount = (metricName) => {

        return data.metrics[metricName]?.values?.count || 0;

    };

    const apiResults = API_REQUESTS.map((api) => {

        const metricName = api.name.replace(/[^a-zA-Z0-9]/g, '_');

        const duration =
            data.metrics[`api_${metricName}_duration`]?.values || {};

        return {

            api: api.name,

            totalRequests: getCount(
                `api_${metricName}_requests`
            ),

            successfulRequests: getCount(
                `api_${metricName}_successes`
            ),

            failedRequests: getCount(
                `api_${metricName}_failures`
            ),

            avgResponseTimeMs: Number(
                (duration.avg || 0).toFixed(2)
            ),

            minResponseTimeMs: Number(
                (duration.min || 0).toFixed(2)
            ),

            maxResponseTimeMs: Number(
                (duration.max || 0).toFixed(2)
            ),

            p95ResponseTimeMs: Number(
                (duration['p(95)'] || 0).toFixed(2)
            ),

            p99ResponseTimeMs: Number(
                (duration['p(99)'] || 0).toFixed(2)
            )
        };

    });

    const report = {

        testSummary: {

            totalApis: API_REQUESTS.length,

            totalDashboardLoads: getCount('dashboard_loads'),

            successfulDashboardLoads: getCount(
                'dashboard_successes'
            ),

            failedDashboardLoads: getCount(
                'dashboard_failures'
            ),

            totalRequests: apiResults.reduce(
                (sum, api) => sum + api.totalRequests, 0
            ),

            totalSuccesses: apiResults.reduce(
                (sum, api) => sum + api.successfulRequests, 0
            ),

            totalFailures: apiResults.reduce(
                (sum, api) => sum + api.failedRequests, 0
            )
        },

        individualApiResults: apiResults
    };

    // ========================================================
    // SIMPLE TERMINAL OUTPUT
    // ========================================================

    const tableHeader =
        'API | Total | Success | Failed | Avg(ms) | P95(ms) | P99(ms)';

    const tableRows = apiResults.map((api) => {

        return `${api.api} | ${api.totalRequests} | ${api.successfulRequests} | ${api.failedRequests} | ${api.avgResponseTimeMs} | ${api.p95ResponseTimeMs} | ${api.p99ResponseTimeMs}`;

    });

    const consoleOutput = [

        '\n========== K6 API LOAD TEST SUMMARY ==========',

        `Total APIs: ${report.testSummary.totalApis}`,

        `Dashboard Loads: ${report.testSummary.totalDashboardLoads}`,

        `Successful Dashboards: ${report.testSummary.successfulDashboardLoads}`,

        `Failed Dashboards: ${report.testSummary.failedDashboardLoads}`,

        `Total API Requests: ${report.testSummary.totalRequests}`,

        `Total API Successes: ${report.testSummary.totalSuccesses}`,

        `Total API Failures: ${report.testSummary.totalFailures}`,

        '',

        tableHeader,

        ...tableRows,

        '==============================================\n'

    ].join('\n');

    return {

        'summary.json': JSON.stringify(report, null, 2),

        stdout: consoleOutput

    };
}
