import { useEffect, useRef, useState } from "react";

// Shared cache for fetched images. Key = originalUrl
const cache = new Map();

// cache entry: { promise, url, refs, controller }

// Optional image proxy, configured through environment variables
const PROXY_HOST = import.meta.env.VITE_PROXY_HOST;
const PROXY_GROUP = import.meta.env.VITE_PROXY_GROUP;
const PROXY_HEADER_PREFIX = import.meta.env.VITE_PROXY_HEADER_PREFIX || "X-Proxy";

function makeProxyBase() {
  return `${PROXY_HOST}/${PROXY_GROUP}/`;
}

function proxyHeaders() {
  return {
    [`${PROXY_HEADER_PREFIX}-Key`]: import.meta.env.VITE_PROXY_KEY,
    [`${PROXY_HEADER_PREFIX}-Group`]: PROXY_GROUP,
  };
}

export function useProxiedImage(originalUrl) {
  const [src, setSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const urlRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    // cleanup previous
    if (urlRef.current) {
      const prev = cache.get(urlRef.current);
      if (prev) {
        prev.refs = Math.max(0, prev.refs - 1);
        if (prev.refs === 0) {
          if (prev.url) URL.revokeObjectURL(prev.url);
          try { prev.controller && prev.controller.abort(); } catch (_) {}
          cache.delete(urlRef.current);
        }
      }
      urlRef.current = null;
    }

    if (!originalUrl) {
      setSrc(null);
      setLoading(false);
      setError(null);
      return;
    }

    const key = originalUrl;
    let entry = cache.get(key);

    if (entry && entry.url) {
      entry.refs++;
      urlRef.current = key;
      if (mounted) {
        setSrc(entry.url);
        setLoading(false);
        setError(null);
      }
      return () => {
        entry.refs = Math.max(0, entry.refs - 1);
        if (entry.refs === 0) {
          if (entry.url) URL.revokeObjectURL(entry.url);
          cache.delete(key);
        }
      };
    }

    if (!entry) {
      const controller = new AbortController();
      const promise = (async () => {
        // without a configured proxy, let the browser load the image directly
        // (demo watches are data URLs and never need a proxy)
        if (!PROXY_HOST || originalUrl.startsWith("data:")) return originalUrl;
        const proxyBase = makeProxyBase();
        const headers = proxyHeaders();
        const resp = await fetch(proxyBase + originalUrl, { headers, mode: "cors", signal: controller.signal });
        if (!resp.ok) throw new Error(`Status ${resp.status}`);
        const blob = await resp.blob();
        const objectUrl = URL.createObjectURL(blob);
        return objectUrl;
      })();

      entry = { promise, url: null, refs: 0, controller };
      cache.set(key, entry);
    }

    entry.refs++;
    urlRef.current = key;
    setLoading(true);
    setError(null);

    entry.promise
      .then((objectUrl) => {
        entry.url = objectUrl;
        if (mounted) setSrc(objectUrl);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.warn("useProxiedImage error", err);
        if (mounted) setError(err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      const cur = cache.get(key);
      if (cur) {
        cur.refs = Math.max(0, cur.refs - 1);
        if (cur.refs === 0) {
          if (cur.url) URL.revokeObjectURL(cur.url);
          try { cur.controller && cur.controller.abort(); } catch (_) {}
          cache.delete(key);
        }
      }
    };
  }, [originalUrl]);

  return { src, loading, error };
}

export default useProxiedImage;
