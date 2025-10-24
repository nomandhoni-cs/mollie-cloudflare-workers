import { NextRequest, NextResponse } from "next/server";
import { mollieClient } from "@/lib/mollie-fetch-client";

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

        // Validate required fields
        if (!amount?.value || !amount?.currency) {
            return NextResponse.json(
                { error: "Amount with value and currency is required" },
                { status: 400 }
            );
        }

        if (!description) {
            return NextResponse.json(
                { error: "Description is required" },
                { status: 400 }
            );
        }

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
            webhookUrl: `https://purple-crabs-sit.loca.lt/api/v1/payments/webhook`,
            metadata: metadata,
        });

        return NextResponse.json({
            paymentId: payment.id,
            checkoutUrl: payment.getCheckoutUrl(),
            status: payment.status,
            amount: payment.amount,
            description: payment.description,
        });
    } catch (error) {
        console.error("Mollie payment creation error:", error);

        // Return more specific error information
        const errorMessage = error instanceof Error ? error.message : "Failed to create payment";

        return NextResponse.json(
            { error: errorMessage },
            { status: 500 },
        );
    }
}
