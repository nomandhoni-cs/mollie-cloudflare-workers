import { NextRequest, NextResponse } from "next/server";
import createMollieClient from "@mollie/api-client";

const mollieClient = createMollieClient({
    apiKey: process.env.MOLLIE_API_KEY || "test_BrRb7HzjAUPdzjNFte49U7j9aJKzE3",
});

interface PaymentRequest {
    amount: {
        value: string;
        currency: string;
    };
    description: string;
    metadata?: Record<string, any>;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as PaymentRequest;
        const { amount, description, metadata } = body;

        // Get the base URL from the request
        const url = new URL(request.url);
        const baseUrl = `${url.protocol}//${url.host}`;

        const payment = await mollieClient.payments.create({
            amount: {
                value: amount.value,
                currency: amount.currency,
            },
            description: description,
            redirectUrl: `${baseUrl}/payment/success`,
            webhookUrl: "https://purple-crabs-sit.loca.lt/api/v1/payments/webhook",
            metadata: metadata,
        });

        return NextResponse.json({
            paymentId: payment.id,
            checkoutUrl: payment.getCheckoutUrl(),
            status: payment.status,
        });
    } catch (error) {
        console.error("Mollie payment creation error:", error);
        return NextResponse.json(
            { error: "Failed to create payment" },
            { status: 500 },
        );
    }
}
