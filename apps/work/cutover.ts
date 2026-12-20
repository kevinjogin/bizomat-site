import backend from './src/worker/index';
export { BoardRoom } from './src/worker/index';

// Keep a single writable ERP until the live data freeze and final reconciliation.
export default {
  ...backend,
  async fetch(request: Request, env: any, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (env.ERP_CUTOVER === 'active' && url.origin==='https://kevos.com') return backend.fetch(request, env, ctx);
    if (url.pathname === '/api/health') return backend.fetch(request, env, ctx);
    const headers = {'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
    if (!['GET','HEAD'].includes(request.method) || /(^|\/)api(\/|$)/.test(url.pathname))
      return new Response('Use the current KEVOS ERP until migration completes.', {status:503,headers});
    const path = /^\/(erp|tasks|finance|crm|company)(\/|$)/.test(url.pathname) ? url.pathname : '/erp/';
    return new Response(null,{status:302,headers:{...headers, Location:'https://kevos.com'+path}});
  }
};

