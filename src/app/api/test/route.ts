import { NextResponse } from 'next/server';

/**
 * A sample API endpoint for load testing.
 * Simulates a small delay to mimic real-world processing.
 */
export async function GET() {
  // Simulate a 50-150ms processing delay
  const delay = Math.floor(Math.random() * 100) + 50;
  await new Promise((resolve) => setTimeout(resolve, delay));

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'Load test endpoint responsive',
  });
}
