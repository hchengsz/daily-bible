// Translation credentials are read only from server environment variables.
export function getRequestApiKey(_request?: Request) {
  return process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
}
