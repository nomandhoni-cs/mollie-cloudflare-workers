// Cloudflare Workers compatibility fix for Mollie API client
// The Mollie client checks process.release.name to ensure it's running in Node.js
// Cloudflare Workers doesn't provide this, so we need to set it manually
// See: https://github.com/mollie/mollie-api-node/issues/208

// Comprehensive polyfill for Cloudflare Workers compatibility
if (typeof globalThis !== 'undefined') {
    // Ensure process exists
    if (typeof globalThis.process === 'undefined') {
        // @ts-expect-error - Polyfill for Cloudflare Workers
        globalThis.process = {};
    }

    // Ensure process.release exists with proper structure
    if (!globalThis.process.release) {
        Object.defineProperty(globalThis.process, 'release', {
            value: { name: 'node' },
            writable: true,
            enumerable: true,
            configurable: true,
        });
    }
}

// Also ensure process.release exists on the regular process object
if (typeof process !== 'undefined') {
    if (!process.release) {
        // @ts-expect-error - Workaround for Cloudflare Workers compatibility
        process.release = { name: 'node' };
    } else if (!process.release.name) {
        // @ts-expect-error - Workaround for Cloudflare Workers compatibility
        process.release = { ...process.release, name: 'node' };
    }
}

// Now import the Mollie client after the polyfill
import createMollieClient from "@mollie/api-client";

// Create and export a configured Mollie client
export const mollieClient = createMollieClient({
    apiKey: process.env.MOLLIE_API_KEY || "test_BrRb7HzjAUPdzjNFte49U7j9aJKzE3",
});

export default mollieClient;