/**
 * The token lives only in memory: an injected script cannot read it from browser storage,
 * but the user has to log in again after a page refresh.
 */
let token: string | null = null

export const getAuthToken = (): string | null => token

export const setAuthToken = (newToken: string | null): void => {
  token = newToken
}
