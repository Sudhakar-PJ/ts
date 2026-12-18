export type Operator<In, Out> = (source: Iterable<In>) => Iterable<Out>;

export function map<T, U>(fn: (item: T) => U): Operator<T, U> {
  return function* (source: Iterable<T>): Generator<U> {
    for (const item of source) {
      yield fn(item);
    }
  };
}

export function filter<T>(predicate: (item: T) => boolean): Operator<T, T> {
  return function* (source: Iterable<T>): Generator<T> {
    for (const item of source) {
      if (predicate(item)) yield item;
    }
  };
}

export function take<T>(count: number): Operator<T, T> {
  if (count < 0 || !Number.isInteger(count))
    throw new RangeError(
      `take() count must be a non-negative integer, got ${count}`,
    );

  return function* (source: Iterable<T>): Generator<T> {
    if (count === 0) return;

    let remaining = count;
    for (const item of source) {
      yield item;
      remaining--;
      if (remaining === 0) return;
    }
  };
}

export function batch<T>(size: number): Operator<T, T[]> {
  if (size <= 0 || !Number.isInteger(size)) {
    throw new RangeError(
      `batch() size must be a positive integer, got ${size}`,
    );
  }

  return function* (source: Iterable<T>): Generator<T[]> {
    let chunk: T[] = [];
    for (const item of source) {
      chunk.push(item);
      if (chunk.length === size) {
        yield chunk;
        chunk = [];
      }
    }
    if (chunk.length > 0) {
      yield chunk;
    }
  };
}

export function enumerate<T>(): Operator<T, [number, T]> {
  return function* (source: Iterable<T>): Generator<[number, T]> {
    let index = 0;
    for (const item of source) {
      yield [index, item];
      index++;
    }
  };
}

export function pipe<A>(source: Iterable<A>): Iterable<A>;
export function pipe<A, B>(
  source: Iterable<A>,
  op1: Operator<A, B>,
): Iterable<B>;
export function pipe<A, B, C>(
  source: Iterable<A>,
  op1: Operator<A, B>,
  op2: Operator<B, C>,
): Iterable<C>;
export function pipe<A, B, C, D>(
  source: Iterable<A>,
  op1: Operator<A, B>,
  op2: Operator<B, C>,
  op3: Operator<C, D>,
): Iterable<D>;
export function pipe<A, B, C, D, E>(
  source: Iterable<A>,
  op1: Operator<A, B>,
  op2: Operator<B, C>,
  op3: Operator<C, D>,
  op4: Operator<D, E>,
): Iterable<E>;
export function pipe(
  source: Iterable<unknown>,
  ...ops: ReadonlyArray<(input: Iterable<never>) => Iterable<unknown>>
): Iterable<unknown> {
  let current: Iterable<unknown> = source;
  for (const op of ops) {
    current = (op as (input: Iterable<unknown>) => Iterable<unknown>)(current);
  }
  return current;
}
