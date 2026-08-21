/**
 * Central API barrel export
 * 
 * Usage:
 *   import { fetchProducts, productKeys } from '@/api';
 *   // or
 *   import { fetchProducts, productKeys } from '../api';
 */

export * from './products';
export * from './orders';
export * from './shipping';
export * from './reviews';
export * from './finance';
export { queryClient } from './queryClient';
