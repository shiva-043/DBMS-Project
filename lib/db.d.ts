import type { Pool, PoolConnection } from 'mysql2/promise';

export const pool: Pool;
export function query<T = any>(sql: string, params?: any[]): Promise<T>;
export function getConnection(): Promise<PoolConnection>;
export function testDbConnection(): Promise<{ success: boolean; result?: any; error?: string }>;
