(() => {
  'use strict';
  // Only these public hosts share cases. Staging builds stay in their own environment.
  const brand = 'https://petterdays.app';
  const studio = 'https://wongkoo.group';
  const hosts = [brand, studio];
  const published = hosts.includes(location.origin);
  const chinese = /^zh-(?:CN|Hans)$/i.test(document.documentElement.lang);
  const shareOrigin = published && chinese ? studio : location.origin;
  const fragments = {
    '/town/': /^$/,
    '/town/age/': /^$/,
    '/town/tailor/': /^$/,
    '/town/join/': /^#(?:job-[0-2]{2}|relay-[0-2]{2}[01][0-5])$/,
    '/town/court/': /^#[a-f0-9]{16}$/,
    '/town/spot/': /^#v1-\d{1,10}-\d{1,8}$/,
    '/town/coats/': /^#[a-z-]{1,32}$/,
    '/town/food/': /^#\d{1,7}(?:-\d{1,7}){10}$/,
    '/town/toxic/': /^$/,
    '/town/water/': /^$/,
  };

  function shareURL(target, source) {
    const input = new URL(target, location.href);
    const pattern = fragments[input.pathname];
    if (input.origin !== location.origin || !pattern || !['qr', 'share'].includes(source)) {
      throw new Error('无效的小镇分享地址');
    }
    // Rebuild, never forward the referring URL, arbitrary queries or form inputs.
    const url = new URL(input.pathname, shareOrigin);
    url.searchParams.set('from', source);
    if (pattern.test(input.hash)) url.hash = input.hash;
    return url;
  }

  function downloadURL(store) {
    const via = new URL(location.href).searchParams.get('via');
    const source = via && Object.hasOwn(fragments, '/town/' + via + '/') ? via : 'town';
    if (published && /MicroMessenger/i.test(navigator.userAgent)) {
      return studio + '/wx/?via=' + source;
    }
    const url = new URL(store);
    url.searchParams.set('ct', (location.origin === studio ? 'wk_' : 'web_') + source);
    return url.href;
  }
  window.pdTown = Object.freeze({shareURL, downloadURL});
})();
