const BASE_URL = "https://api.assemblyai.com/v2";
const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 60;

export async function transcribeToVtt(audioUrl: string): Promise<string> {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;
  if (!apiKey) throw new Error("ASSEMBLYAI_API_KEY is not set");

  const auth = { authorization: apiKey };

  const submit = await fetch(`${BASE_URL}/transcript`, {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ audio_url: audioUrl }),
  });
  if (!submit.ok) {
    throw new Error(`AssemblyAI submit failed (${submit.status})`);
  }
  const { id } = await submit.json();
  if (!id) throw new Error("AssemblyAI did not return a transcript id");

  for (let attempt = 0; attempt < MAX_POLLS; attempt++) {
    const res = await fetch(`${BASE_URL}/transcript/${id}`, { headers: auth });
    const data = await res.json();

    if (data.status === "completed") {
      const vtt = await fetch(`${BASE_URL}/transcript/${id}/vtt`, { headers: auth });
      if (!vtt.ok) throw new Error(`AssemblyAI VTT export failed (${vtt.status})`);
      return await vtt.text();
    }
    if (data.status === "error") {
      throw new Error(data.error || "Transcription failed");
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error("Transcription timed out");
}
