export function webgl() {
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('webgl2');
    ctx?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ctx;
  } catch {
    return false;
  }
}

// Heavy work waits for the text and the load event, then for an idle moment.
export function afterLoad(fn: () => void) {
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 200));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

export const small = () => matchMedia('(max-width: 899px), (pointer: coarse)').matches;
