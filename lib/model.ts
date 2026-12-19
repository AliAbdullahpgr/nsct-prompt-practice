const ENDPOINT = process.env.COMMANDCODE_API_URL ?? "https://api.commandcode.ai/provider/v1/chat/completions";
const MODEL = "deepseek/deepseek-v4.1-flash";
/** Same model on quicker servers, used when the first request stalls or returns something unusable. */
const RETRY_MODEL = "deepseek/deepseek-v4.1-flash-fast";
/** Two requests in a row have to fit inside a route's 300-second limit. */
const REQUEST_TIMEOUT_MS = 130_000;

type JsonRequest<Parsed> = { system: string; user: string; temperature: number; parse: (json: unknown) => Parsed };

async function requestOnce<Parsed>(model: string, { system, user, temperature, parse }: JsonRequest<Parsed>) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.COMMANDCODE_API_KEY}` },
    body: JSON.stringify({
      model,
      reasoning_effort: "low",
      temperature,
      max_tokens: 16000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Command Code API ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const completion = await response.json();
  const content: string = completion.choices[0].message.content;
  return parse(JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1)));
}

export async function requestJson<Parsed>(request: JsonRequest<Parsed>) {
  try {
    return await requestOnce(MODEL, request);
  } catch (error) {
    console.warn(`Model request failed, retrying on ${RETRY_MODEL}`, error);
    return requestOnce(RETRY_MODEL, request);
  }
}
