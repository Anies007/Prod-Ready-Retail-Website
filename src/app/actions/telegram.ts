'use server';

import { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export async function sendTelegramOrderNotification(order: Order) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || botToken === "YOUR_TELEGRAM_BOT_TOKEN") {
        console.error("Telegram bot token is not configured.");
        return;
    }
    if (!chatId || chatId === "YOUR_TELEGRAM_CHAT_ID") {
        console.error("Telegram chat ID is not configured.");
        return;
    }

    const itemsSummary = order.items.map(item => `  - ${item.name} (x${item.quantity})`).join('\\n');
    
    const message = `
*New Order Received!* ✨

*Order ID:* \`${order.id}\`
*Customer:* ${order.customerName}
*Email:* ${order.customerEmail}
*Address:* ${order.shippingAddress}
*Total Amount:* *${formatPrice(order.total)}*

*Items:*
${itemsSummary}
    `.trim();

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown',
            }),
        });

        const result = await response.json();

        if (!result.ok) {
            throw new Error(`Telegram API Error: ${result.description}`);
        }

    } catch (error) {
        console.error("Failed to send message to Telegram:", error);
        throw error;
    }
}
