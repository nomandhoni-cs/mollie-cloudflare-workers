// Custom Mollie API client for Cloudflare Workers
// Uses native fetch instead of Node.js https module
// Based on Mollie API documentation: https://docs.mollie.com/reference/create-payment

interface MollieAmount {
    value: string;
    currency: string;
}

interface MolliePaymentRequest {
    amount: MollieAmount;
    description: string;
    redirectUrl: string;
    webhookUrl?: string;
    metadata?: Record<string, any>;
    method?: string | string[];
    locale?: string;
    sequenceType?: 'oneoff' | 'first' | 'recurring';
    customerId?: string;
    mandateId?: string;
}

interface MolliePayment {
    resource: string;
    id: string;
    mode: string;
    createdAt: string;
    status: 'open' | 'canceled' | 'pending' | 'authorized' | 'expired' | 'failed' | 'paid';
    isCancelable: boolean;
    authorizedAt?: string;
    paidAt?: string;
    canceledAt?: string;
    expiresAt?: string;
    expiredAt?: string;
    failedAt?: string;
    amount: MollieAmount;
    amountRefunded?: MollieAmount;
    amountRemaining?: MollieAmount;
    description: string;
    redirectUrl: string;
    webhookUrl?: string;
    method?: string;
    metadata?: Record<string, any>;
    locale?: string;
    countryCode?: string;
    profileId: string;
    sequenceType?: string;
    settlementAmount?: MollieAmount;
    _links: {
        self: {
            href: string;
            type: string;
        };
        checkout?: {
            href: string;
            type: string;
        };
        dashboard?: {
            href: string;
            type: string;
        };
        documentation?: {
            href: string;
            type: string;
        };
    };
    getCheckoutUrl(): string | null;
}

interface MollieClientConfig {
    apiKey: string;
    baseUrl?: string;
}

class MollieFetchClient {
    private apiKey: string;
    private baseUrl: string;

    constructor(config: MollieClientConfig) {
        this.apiKey = config.apiKey;
        this.baseUrl = config.baseUrl || 'https://api.mollie.com/v2';
    }

    private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const response = await fetch(url, {
            ...options,
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'User-Agent': 'Mollie/Custom-Fetch-Client',
                ...options.headers,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({})) as any;
            throw new Error(`Mollie API Error: ${response.status} - ${errorData.detail || errorData.title || response.statusText}`);
        }

        return response.json();
    }

    payments = {
        create: async (data: MolliePaymentRequest): Promise<MolliePayment> => {
            // Validate required fields
            if (!data.amount?.value || !data.amount?.currency) {
                throw new Error('Amount with value and currency is required');
            }
            if (!data.description) {
                throw new Error('Description is required');
            }
            if (!data.redirectUrl) {
                throw new Error('Redirect URL is required');
            }

            const payment = await this.makeRequest<MolliePayment>('/payments', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            // Add the getCheckoutUrl method to the payment object
            (payment as any).getCheckoutUrl = function () {
                return this._links?.checkout?.href || null;
            };

            return payment;
        },

        get: async (paymentId: string): Promise<MolliePayment> => {
            if (!paymentId) {
                throw new Error('Payment ID is required');
            }

            const payment = await this.makeRequest<MolliePayment>(`/payments/${paymentId}`);

            // Add the getCheckoutUrl method to the payment object
            (payment as any).getCheckoutUrl = function () {
                return this._links?.checkout?.href || null;
            };

            return payment;
        },
    };
}

// Create and export the client instance
export const mollieClient = new MollieFetchClient({
    apiKey: process.env.MOLLIE_API_KEY || "test_BrRb7HzjAUPdzjNFte49U7j9aJKzE3",
});

export default mollieClient;