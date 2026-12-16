import { useEffect } from 'react';
import { applyThemeColor, useTheme } from './theme';

export interface PageMeta {
    title: string;
    description: string;
    lang: 'en' | 'id';
    robots?: string;
    canonical?: string;
    og?: {
        type: string;
        locale: string;
        title: string;
        description: string;
        url: string;
        image?: string;
    };
    themeDark?: string;
}

function setMetaByName(name: string, content: string): void {
    let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.append(meta);
    }
    meta.content = content;
}

function removeMeta(selector: string): void {
    document.head.querySelectorAll(selector).forEach(element => element.remove());
}

function setMetaByProperty(property: string, content: string): void {
    let meta = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.append(meta);
    }
    meta.content = content;
}

function setCanonical(href: string): void {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.append(link);
    }
    link.href = href;
}

/**
 * Updates document head metadata per route so SPA navigation preserves each
 * page's title, description, robots directives (noindex on private routes),
 * canonical URL and Open Graph tags.
 */
export function useDocumentMeta(meta: PageMeta): void {
    const { isDark } = useTheme();

    useEffect(() => {
        document.title = meta.title;
        document.documentElement.lang = meta.lang;
        setMetaByName('description', meta.description);

        if (meta.robots) setMetaByName('robots', meta.robots);
        else removeMeta('meta[name="robots"]');

        if (meta.canonical) setCanonical(meta.canonical);
        else removeMeta('link[rel="canonical"]');

        if (meta.og) {
            setMetaByProperty('og:type', meta.og.type);
            setMetaByProperty('og:locale', meta.og.locale);
            setMetaByProperty('og:title', meta.og.title);
            setMetaByProperty('og:description', meta.og.description);
            setMetaByProperty('og:url', meta.og.url);
            if (meta.og.image) setMetaByProperty('og:image', meta.og.image);
            else removeMeta('meta[property="og:image"]');
        } else {
            removeMeta('meta[property^="og:"]');
        }

        if (meta.themeDark) document.body.dataset.themeDark = meta.themeDark;
        else delete document.body.dataset.themeDark;

        applyThemeColor(isDark ? 'dark' : 'light');
    }, [meta, isDark]);
}
