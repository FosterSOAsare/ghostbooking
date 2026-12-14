// Settings from .env (see .env.example). Only VITE_* variables reach the browser.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_WS_URL?: string
}
