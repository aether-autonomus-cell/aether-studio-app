/**
 * Global render lock — canvas encoding is CPU/GPU heavy, so agent-queue jobs
 * and the user's own Generate button take turns instead of fighting.
 */
let chain: Promise<unknown> = Promise.resolve();

export function withRenderLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
