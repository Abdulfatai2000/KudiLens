type Listener = () => void;

/**
 * Lightweight pub/sub store helper so mutations in one screen immediately
 * refresh Home, History, Analytics, Budgets, and Settings across the app.
 */
export class ReactiveStore<T> {
  private state: T;
  private listeners = new Set<Listener>();

  constructor(initialState: T) {
    this.state = initialState;
  }

  getState(): T {
    return this.state;
  }

  setState(updater: T | ((prev: T) => T)): void {
    this.state =
      typeof updater === 'function'
        ? (updater as (prev: T) => T)(this.state)
        : updater;
    this.listeners.forEach((listener) => listener());
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

const dataListeners = new Set<Listener>();
let dataRevision = 0;

export function getDataRevision(): number {
  return dataRevision;
}

export function subscribeDataChanges(listener: Listener): () => void {
  dataListeners.add(listener);
  return () => {
    dataListeners.delete(listener);
  };
}

export function emitDataChange(): void {
  dataRevision += 1;
  dataListeners.forEach((listener) => listener());
}
