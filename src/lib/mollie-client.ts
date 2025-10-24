// Mollie API client wrapper for Cloudflare Workers
// The process.release check has been patched out via scripts/patch-mollie.js
// See: https://github.com/mollie/mollie-api-node/issues/208

import createMollieClient from "@mollie/api-client";

// Create and export a configured Mollie client
export const mollieClient = createMollieClient({
    apiKey: process.env.MOLLIE_API_KEY || "test_BrRb7HzjAUPdzjNFte49U7j9aJKzE3",
});

export default mollieClient;