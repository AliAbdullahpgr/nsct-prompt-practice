import { getVercelOidcToken } from "@vercel/oidc";

type Provider = { name: string; url: string; getToken: () => string | undefined | Promise<string>; options?: object };

/** `only` stops the gateway from moving a request to a provider billed outside the Token Pass allowance. */
const TOKEN_PASS: Provider = {
  name: "Vercel Token Pass",
  url: "https://ai-gateway.vercel.sh/v1/chat/completions",
  getToken: () => getVercelOidcToken(),
  options: { providerOptions: { gateway: { only: ["token-pass"] } } },
};
const COMMAND_CODE: Provider = {
  name: "Command Code",
  url: process.env.COMMANDCODE_API_URL ?? "https://api.commandcode.ai/provider/v1/chat/completions",
  getToken: () => process.env.COMMANDCODE_API_KEY,
};
const MODEL = "deepseek/deepseek-v4.1-flash";
/** Two requests in a row have to fit inside a route's 300-second limit. */
const REQUEST_TIMEOUT_MS = 130_000;

type JsonRequest<Parsed> = { system: string; user: string; temperature: number; parse: (json: unknown) => Parsed };

async function requestOnce<Parsed>(provider: Provider, { system, user, temperature, parse }: JsonRequest<Parsed>) {
  const response = await fetch(provider.url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${await provider.getToken()}` },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: "low",
      temperature,
      max_tokens: 16000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      ...provider.options,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${provider.name} API ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const completion = await response.json();
  const content: string = completion.choices[0].message.content;
  return parse(JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1)));
}

export async function requestJson<Parsed>(request: JsonRequest<Parsed>) {
  try {
    return await requestOnce(TOKEN_PASS, request);
  } catch (error) {
    // Also covers a used-up or cancelled Token Pass, so marking keeps working.
    console.warn(`${TOKEN_PASS.name} request failed, retrying once on ${COMMAND_CODE.name}`, error);
    return requestOnce(COMMAND_CODE, request);
  }
}
