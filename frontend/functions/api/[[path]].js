export async function onRequest(context) {
  const url = new URL(context.request.url);
  const targetUrl = `https://nav-jyoti-backend.onrender.com${url.pathname}${url.search}`;
  const request = new Request(targetUrl, context.request);
  return fetch(request);
}
