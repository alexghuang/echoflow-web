export async function onRequestGet({ request }) {
  const host = new URL(request.url).hostname;
  const isCN = host.includes('xingzheji.com');
  const baseUrl = isCN
    ? 'https://echoflow.xingzheji.com'
    : 'https://echoflow.alexghuang.com';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
