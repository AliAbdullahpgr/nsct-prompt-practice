/** isSaved is true once the server holds the prompt, even if marking it did not finish. */
export async function requestMarking(attemptId: string, prompt?: string): Promise<{ isSaved: boolean; message: string }> {
  try {
    const response = await fetch(`/api/attempts/${attemptId}/mark`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const body = await response.json();
    return { isSaved: response.ok || response.status === 429 || response.status === 502, message: body.message ?? "" };
  } catch (error) {
    console.error("Marking request failed", error);
    return { isSaved: false, message: "The connection dropped. Check your internet and submit again." };
  }
}
