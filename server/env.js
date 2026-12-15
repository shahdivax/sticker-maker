// Settings like COBALT_API_URL. Node (`npm run dev`, Vercel) has them in process.env; Cloudflare Pages
// Functions pass them per request as context.env, so functions/ calls setEnv() first.
let bound = {};
export const setEnv = (env) => { bound = env ?? {}; };
export const env = (name) => bound[name] ?? globalThis.process?.env?.[name];
