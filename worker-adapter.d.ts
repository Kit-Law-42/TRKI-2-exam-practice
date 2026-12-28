declare module '*workers/default/bundle/index.js' {
  const worker: {
    fetch(request: Request, env: object): Promise<Response>;
  };
  export default worker;
}
