const GENERIC_ERROR = 'Nu am putut obține un răspuns. Încearcă din nou.';

export async function sendChatMessage(messages, lang = 'ro') {
  const payload = messages
    .filter((m) => !m.isError)
    .map(({ role, content }) => ({ role, content }));

  let response;
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: payload, lang }),
    });
  } catch {
    throw new Error('Nu există conexiune la server.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.reply) {
    throw new Error(data.error || GENERIC_ERROR);
  }
  return data.reply;
}
