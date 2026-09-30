export type QueryParameters = Record<string, unknown>;

export interface DatabaseClient<TResult = unknown> {
  query<T = TResult>(sql: string, parameters?: QueryParameters): Promise<T[]>;
  close(): Promise<void>;
}
