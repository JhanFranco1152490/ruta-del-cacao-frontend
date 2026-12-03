import { runOfflineBootstrap } from './bootstrap';

// Cada cuánto se vuelve a intentar lo que quedó pendiente aunque nada avise.
export const QUEUE_RETRY_MS = 60_000;

// Envía lo pendiente ahora, cuando vuelve la conexión, cuando el Service Worker avisa que corrió una
// sincronización en segundo plano y cada cierto tiempo: un envío que falló con la red aparentemente
// puesta no produce ningún aviso. Devuelve la función que deja de escuchar.
export function watchOfflineSync(userId: string) {
  const sync = () => void runOfflineBootstrap(userId);
  sync();

  window.addEventListener('online', sync);
  const onMessage = (event: MessageEvent) => {
    if (event.data?.type === 'cacao-sync') sync();
  };
  navigator.serviceWorker?.addEventListener('message', onMessage);
  const retry = setInterval(() => {
    if (navigator.onLine) sync();
  }, QUEUE_RETRY_MS);

  return () => {
    window.removeEventListener('online', sync);
    navigator.serviceWorker?.removeEventListener('message', onMessage);
    clearInterval(retry);
  };
}
