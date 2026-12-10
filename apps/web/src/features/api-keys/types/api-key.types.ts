/** Response of POST /keys. The full key is only returned this once. */
export interface CreatedApiKey {
  id: string;
  prefix: string;
  createdAt: string;
  key: string;
}
