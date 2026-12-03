import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageMetadata, SITE_URL } from '@/data/pageMetadata.mjs';

export default function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = pageMetadata(pathname);
    document.title = meta.title;
    const set = (attribute: string, key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute,key); document.head.append(element); }
      element.content = value;
    };
    set('name','description',meta.description);
    set('name','robots',meta.index ? 'index, follow' : 'noindex, nofollow');
    set('property','og:title',meta.title);
    set('property','og:description',meta.description);
    set('property','og:url',meta.canonical || SITE_URL);
    set('name','twitter:title',meta.title);
    set('name','twitter:description',meta.description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (meta.canonical) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
      canonical.href = meta.canonical;
    } else canonical?.remove();
  },[pathname]);
  return null;
}
