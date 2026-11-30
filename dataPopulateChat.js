import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
import { scenario } from 'k6/execution';

const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');

const URL = 'https://qasocial.netomi.com/v1/webhook';
const BOT_REFERENCE_ID = 'a21d4252-7396-4784-81f0-1d0bb4bba8e7';
const USER_ID = 'b93e7906-14fa-4799-b1ec-dd6bc7c3a7fc';

const HEADERS = {
    'Content-Type': 'application/json',
    'x_integration': 'NETOMI_WEB_WIDGET',
    'x-channel': 'CHAT',
    'x-bot-ref-id': BOT_REFERENCE_ID
};

const USER_QUERIES = JSON.parse(open('./user_queries.json')).user_queries;

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.floor(Math.random() * 16);
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export const options = {
    scenarios: {
        social_api_load: {
            executor: 'constant-arrival-rate',
            rate: 25,
            timeUnit: '1s',
            duration: '10m',
            preAllocatedVUs: 20,
            maxVUs: 100,
            gracefulStop: '30s'
        }
    },
    thresholds: {
        dropped_iterations: ['count==0']
    }
};

export default function () {

    const globalIteration = scenario.iterationInTest;

    const queryIndex = globalIteration % USER_QUERIES.length;
    const selectedQuery = USER_QUERIES[queryIndex];

    const conversationId = generateUUID();
    const messageId = generateUUID();

    const currentTimestamp = Date.now();

    const dateTime = new Date(currentTimestamp).toLocaleString('en-GB', {
        timeZone: 'Asia/Kolkata',
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).replace(',', ' -');

    const payload = {
        conversationId: conversationId,
        ownerType: 'BOT',

        messagePayload: {
            text: selectedQuery,
            label: selectedQuery,
            messageId: messageId,
            timestamp: currentTimestamp
        },

        userDetails: {
            userId: USER_ID,
            emailId: ''
        },

        additionalAttributes: {
            CUSTOM_ATTRIBUTES: [
                {
                    type: 'TEXT',
                    name: 'widget_id',
                    value: null,
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'user_date_time',
                    value: dateTime,
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'user_timezone',
                    value: 'Asia/Calcutta',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'visitor_url',
                    value: `https://aistudio-qa.netomi.com/preview?botRefId=6185fb12-5431-49b8-bb0f-17a23b127996&src=https://chatapps-qa-a.netomi.com`,
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'current_user_agent',
                    value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'current_device_type',
                    value: 'desktop',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'current_platform',
                    value: 'MacOs',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'ip_address',
                    value: '2405:201:4015:c129:cc6c:2d79:e4cd:4112',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'sdk',
                    value: 'web',
                    scope: 'LIFE_TIME'
                },
                {
                    type: 'TEXT',
                    name: 'generated_by',
                    scope: 'LIFE_TIME',
                    value: 'USER'
                },
                {
                    type: 'TEXT',
                    name: 'MULTI_CHANNEL_ORIGIN',
                    scope: 'LIFE_TIME',
                    value: 'CHAT'
                }
            ]
        }
    };

    console.log(
        `WEBHOOK REQUEST | VU: ${__VU} | GlobalIter: ${globalIteration} | ` +
        `Conversation ID: ${conversationId} | Message ID: ${messageId} | Query: ${selectedQuery}`
    );

    const response = http.post(URL, JSON.stringify(payload), {
        headers: HEADERS,
        timeout: '60s'
    });

    let responseJson = null;
    let responsePayload = null;
    let responseStatusCode = null;
    let responseStatusMessage = null;
    let responseId = null;

    try {
        responseJson = response.json();

        responseStatusCode = responseJson.statusCode;
        responseStatusMessage = responseJson.statusMessage;
        responsePayload = responseJson.payload;

        if (Array.isArray(responsePayload) && responsePayload.length > 0) {
            responseId = responsePayload[0];
        }
    } catch (e) {
        console.error(
            `RESPONSE JSON PARSING FAILED | Conversation ID: ${conversationId} | Error: ${e.message}`
        );
    }

    const passed = check(response, {
        'HTTP status is 2xx': (r) => r.status >= 200 && r.status < 300,

        'Response is valid JSON': () => responseJson !== null,

        'Webhook statusCode is successful': () =>
            responseStatusCode === 'SUCCESS',

        'Webhook response payload exists': () =>
            Array.isArray(responsePayload) &&
            responsePayload.length > 0,

        'Webhook response ID is not empty': () =>
            responseId !== null &&
            responseId !== undefined &&
            String(responseId).trim() !== ''
    });

    console.log(
        `WEBHOOK RESPONSE | ` +
        `HTTP Status: ${response.status} | ` +
        `API Status: ${responseStatusCode} | ` +
        `Status Message: ${responseStatusMessage} | ` +
        `Request Conversation ID: ${conversationId} | ` +
        `Request Message ID: ${messageId} | ` +
        `Response ID: ${responseId} | ` +
        `Body: ${response.body}`
    );

    if (passed) {
        successfulRequests.add(1);

        console.log(
            `SUCCESS | Request Conversation ID: ${conversationId} | ` +
            `Response ID: ${responseId}`
        );

    } else {
        failedRequests.add(1);

        console.error(
            `FAILED | VU: ${__VU} | GlobalIter: ${globalIteration} | ` +
            `Request Conversation ID: ${conversationId} | ` +
            `Request Message ID: ${messageId} | ` +
            `Query: ${selectedQuery} | ` +
            `HTTP Status: ${response.status} | ` +
            `API Status: ${responseStatusCode} | ` +
            `Response: ${response.body}`
        );
    }
}
