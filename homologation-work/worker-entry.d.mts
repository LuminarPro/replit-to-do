export function handlePrivateFile(request: Request, env: unknown, url: URL): Promise<Response>;
declare const worker: {
  isAuthenticated(request: Request, env: unknown): Promise<boolean>;
  fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> | Response;
};

export default worker;
