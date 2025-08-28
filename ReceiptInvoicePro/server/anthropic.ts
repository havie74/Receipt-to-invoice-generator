import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-5-sonnet-20241022" which was released October 22, 2024
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function extractReceiptData(base64Image: string) {
  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: [
          {
            type: "text",
            text: "Please analyze this receipt image and extract the following information in JSON format:\n" +
                  "1. Array of items with description, quantity, unit price, and total amount\n" +
                  "2. Subtotal\n" +
                  "3. Tax rate (if available, otherwise assume standard rate)\n" +
                  "4. Tax amount\n" +
                  "5. Total amount\n" +
                  "Format as {items: [{description, quantity, unitPrice, amount}], subtotal, taxRate, taxAmount, total}"
          },
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: base64Image
            }
          }
        ]
      }]
    });

    return JSON.parse(response.content[0].text);
  } catch (error) {
    throw new Error(`Failed to extract receipt data: ${error.message}`);
  }
}
