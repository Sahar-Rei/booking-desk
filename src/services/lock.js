/**
 * Exclusive lock for read-check-write transactions.
 *
 * Tasks queue on an in-memory promise chain (same tab) and, where the browser
 * supports it, also take a Web Lock so other tabs of this origin wait too.
 */
export function createLock(name) {
  let tail = Promise.resolve()

  const runAcrossTabs = async (task) => {
    if (!globalThis.navigator?.locks) return task()
    let started = false
    try {
      return await navigator.locks.request(name, () => {
        started = true
        return task()
      })
    } catch (error) {
      if (started) throw error // a real error from the task
      return task() // Web Locks unavailable (e.g. sandboxed frame)
    }
  }

  return function withLock(task) {
    const result = tail.then(() => runAcrossTabs(task))
    tail = result.catch(() => {})
    return result
  }
}
