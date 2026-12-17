/** Renders schema.org data. Pass one object or an array (wrapped in an @graph). */
export default function JsonLd({ data }) {
  const json = Array.isArray(data)
    ? { '@context': 'https://schema.org', '@graph': data }
    : { '@context': 'https://schema.org', ...data };
  // Escape "<" so content can never close the script tag.
  const html = JSON.stringify(json).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: html }} />;
}
