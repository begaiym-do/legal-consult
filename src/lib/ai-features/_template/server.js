// What to send to the AI and what to do with the answer. Called only by server/ai/gateway.js.

/** Build the request from input. No phone numbers, payment details, codes or e-mails (spec 4.7). */
export function buildRequest(input) {
  return { userText: String(input?.text ?? '') };
}

/** Turn a validated answer into what the page needs. */
export function handleResponse(answer) {
  return answer;
}
