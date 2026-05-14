import Metronome from "@metronome/sdk";

let _client: Metronome | null = null;

function getClient(): Metronome {
  if (!_client) {
    _client = new Metronome({
      bearerToken: process.env.METRONOME_API_KEY!,
    });
  }
  return _client;
}

export const metronome = new Proxy({} as Metronome, {
  get(_, prop) {
    return (getClient() as unknown as Record<string | symbol, unknown>)[prop];
  },
});
