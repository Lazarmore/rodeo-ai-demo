// Vercel function at /api/mcp.
import { handleMcp } from '../lib/mcp.mjs';

export default function handler(request, response) {
  return handleMcp(request, response, request.body);
}
