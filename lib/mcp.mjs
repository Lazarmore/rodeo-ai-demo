import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { ACTIVITIES, EVENTS, MEMBERSHIPS, plusValue } from './club.mjs';

const annotations = { readOnlyHint: true, openWorldHint: false };
const amount = (description, maximum) => ({ type: 'number', minimum: 0, maximum, description });

export const TOOLS = [
  {
    name: 'get_activity',
    description: 'What happens at a Rodeo Club activity, where it is and what a first-timer should know. Leave activity out to get all of them.',
    inputSchema: { type: 'object', properties: { activity: { type: 'string', enum: Object.keys(ACTIVITIES) } } },
    annotations,
  },
  {
    name: 'get_membership',
    description: 'What the free RODEO ID and the paid RODEO+ include, prices, points and cancelling.',
    inputSchema: { type: 'object', properties: {} },
    annotations,
  },
  {
    name: 'check_plus_value',
    description: 'Calculates whether RODEO+ pays off for this visitor. Event prices are not published, so ask the visitor for both required numbers and never guess them.',
    inputSchema: {
      type: 'object',
      properties: {
        paidEventsPerMonth: amount('Paid RODEO events the visitor expects to attend in a month', 31),
        averagePriceEur: amount('What one paid event costs on average, in EUR', 500),
        clothingPerYearEur: amount('What the visitor spends on RODEO clothing in a year, in EUR. Optional', 5000),
      },
      required: ['paidEventsPerMonth', 'averagePriceEur'],
    },
    annotations,
  },
  {
    name: 'get_next_events',
    description: 'Where to find the dates of the next events.',
    inputSchema: { type: 'object', properties: {} },
    annotations,
  },
];

const text = (value, isError = false) => ({ isError, content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }] });

export function callTool(name, args = {}) {
  if (name === 'get_activity') {
    if (args.activity === undefined || args.activity === null) return text(ACTIVITIES);
    return Object.hasOwn(ACTIVITIES, args.activity)
      ? text(ACTIVITIES[args.activity])
      : text(`Unknown activity. Use one of: ${Object.keys(ACTIVITIES).join(', ')}.`, true);
  }
  if (name === 'get_membership') return text(MEMBERSHIPS);
  if (name === 'get_next_events') return text(EVENTS);
  if (name === 'check_plus_value') {
    const { properties, required } = TOOLS.find(t => t.name === name).inputSchema;
    const input = {};
    for (const [key, { maximum }] of Object.entries(properties)) {
      const raw = args[key];
      if (raw === undefined || raw === null || raw === '') {
        if (required.includes(key)) return text(`Ask the visitor for ${key}.`, true);
        continue;
      }
      // Models sometimes send a number as text.
      const n = typeof raw === 'string' ? Number(raw) : raw;
      if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > maximum) return text(`${key} must be a number from 0 to ${maximum}.`, true);
      input[key] = n;
    }
    return text(plusValue(input));
  }
  return text(`Unknown tool ${name}`, true);
}

// Stateless Streamable HTTP: one server and one transport per request. `body` is the parsed body, if the host already read it.
export async function handleMcp(request, response, body) {
  // No sessions, so there is no stream to open with GET. Without this a GET would hang until the host's time limit.
  if (request.method !== 'POST') return response.writeHead(405, { Allow: 'POST' }).end();
  const server = new Server({ name: 'rodeo-club-demo', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = callTool(params.name, params.arguments);
    if (process.env.LOG_TOOLS) console.log(params.name, JSON.stringify(params.arguments ?? {}), result.isError ? 'error' : 'ok');
    return result;
  });
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => { void transport.close(); void server.close(); });
  await server.connect(transport);
  await transport.handleRequest(request, response, body);
}
