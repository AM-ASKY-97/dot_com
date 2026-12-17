/**
 * The token survives a page refresh and is removed when the tab closes.
 *
 * Scripts on the page can read sessionStorage, so never render unescaped HTML from users or the API.
 */
const STORAGE_KEY = 'auth_token'

export const getAuthToken = (): string | null => sessionStorage.getItem(STORAGE_KEY)

export const setAuthToken = (token: string): void => sessionStorage.setItem(STORAGE_KEY, token)

export const clearAuthToken = (): void => sessionStorage.removeItem(STORAGE_KEY)
