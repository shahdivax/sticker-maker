// Settings like COBALT_API_URL. Node (`npm run dev`) has them in process.env; a Cloudflare Worker gets them
// per request as `env`, so worker.js calls setEnv() first.
let bound = {};
export const setEnv = (env) => { bound = env ?? {}; };
export const env = (name) => bound[name] ?? globalThis.process?.env?.[name];
