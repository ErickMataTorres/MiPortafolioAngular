// Normalize old bookmarks before Angular hydrates the language-specific document.
export function legacyLanguageUrl(url: URL): URL | null {
  const language = url.searchParams.get('lang');
  if (language !== 'es' && language !== 'en') return null;

  const destination = new URL(url);
  destination.pathname = language === 'en' ? '/en/' : '/';
  destination.searchParams.delete('lang');
  return destination;
}
