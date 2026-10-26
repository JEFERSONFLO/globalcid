export type HomeRefreshTask = () => void | Promise<unknown>;

export async function settleHomeRefresh(
  tasks: readonly HomeRefreshTask[],
): Promise<PromiseSettledResult<unknown>[]> {
  return Promise.allSettled(
    tasks.map((task) => Promise.resolve().then(task)),
  );
}
