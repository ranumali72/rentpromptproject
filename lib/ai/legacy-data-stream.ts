import type { LanguageModelUsage, TextStreamPart, ToolSet } from "ai";

/**
 * Serialises a `streamText()` result using the AI SDK v3 "data stream" wire
 * protocol (v1) that our AI routes have always returned:
 *
 *   0:"text delta"\n          one line per text delta
 *   3:""\n                    stream error (message masked, as before)
 *   e:{finishReason,usage,isContinued}\n   step finished
 *   d:{finishReason,usage}\n  message finished
 *
 * with `Content-Type: text/plain; charset=utf-8` and
 * `X-Vercel-AI-Data-Stream: v1`, which the search `useChat` client
 * (@ai-sdk/react 1.x, `streamProtocol: "data"`) parses. Newer AI SDK majors
 * only emit the SSE "UI message stream", so this keeps the browser <-> route
 * contract unchanged.
 *
 * With ai@3, `await streamText()` rejected when the provider request itself
 * failed (bad key, rate limit after retries, invalid prompt, ...), and routes
 * answered those with their own 500 JSON error. Newer majors report such
 * failures inside the stream instead, so an error that arrives before the
 * first step has started is re-thrown here to keep that behaviour.
 */
export async function toLegacyDataStreamResponse<TOOLS extends ToolSet>(result: {
  fullStream: AsyncIterable<TextStreamPart<TOOLS>>;
}): Promise<Response> {
  const iterator = result.fullStream[Symbol.asyncIterator]();
  const encoder = new TextEncoder();

  // Wait until the provider has started answering (or failed).
  const pending: TextStreamPart<TOOLS>[] = [];
  let finished = false;
  while (true) {
    const next = await iterator.next();
    if (next.done) {
      finished = true;
      break;
    }
    const part = next.value;
    if (part.type === "error") {
      await iterator.return?.();
      throw part.error;
    }
    pending.push(part);
    if (part.type === "start-step" || part.type === "finish") break;
  }

  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      while (true) {
        let part: TextStreamPart<TOOLS> | undefined = pending.shift();
        if (part === undefined) {
          if (finished) {
            controller.close();
            return;
          }
          const next = await iterator.next();
          if (next.done) {
            finished = true;
            continue;
          }
          part = next.value;
        }
        const line = formatLegacyDataStreamPart(part);
        if (line !== undefined) {
          controller.enqueue(encoder.encode(line));
          return;
        }
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Vercel-AI-Data-Stream": "v1",
    },
  });
}

// ai@3 reported unknown token counts as NaN (serialised as null).
function legacyUsage(usage: LanguageModelUsage | undefined) {
  return {
    promptTokens: usage?.inputTokens ?? NaN,
    completionTokens: usage?.outputTokens ?? NaN,
  };
}

function formatLegacyDataStreamPart<TOOLS extends ToolSet>(
  part: TextStreamPart<TOOLS>
): string | undefined {
  switch (part.type) {
    case "text-delta":
      // ai@3 never forwarded empty text deltas.
      return part.text.length > 0 ? `0:${JSON.stringify(part.text)}\n` : undefined;
    case "error":
      // ai@3 masked error details by default (empty error message).
      return `3:${JSON.stringify("")}\n`;
    case "finish-step":
      return `e:${JSON.stringify({
        finishReason: part.finishReason,
        usage: legacyUsage(part.usage),
        isContinued: false,
      })}\n`;
    case "finish":
      return `d:${JSON.stringify({
        finishReason: part.finishReason,
        usage: legacyUsage(part.totalUsage),
      })}\n`;
    default:
      // start / start-step / text-start / text-end etc. have no v1 equivalent.
      return undefined;
  }
}
