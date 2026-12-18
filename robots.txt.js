export async function onRequestGet({ request }) {
  const host = new URL(request.url).hostname;
  const isCN = host.includes('xingzheji.com');
  const baseUrl = isCN
    ? 'https://echoflow.xingzheji.com'
    : 'https://echoflow.alexghuang.com';

  const text = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
