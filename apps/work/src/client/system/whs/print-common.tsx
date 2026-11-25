// BIZOMAT WHS, Release W2: what the printable pages share: the company's name (from /me) for the page's header.
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { whsPath, type WhsMe } from './api';

export function useWhsMe(companyId: string) {
  return useQuery({ queryKey: ['whs', companyId, 'me'], queryFn: () => get<WhsMe>(whsPath(companyId, '/me')) });
}
