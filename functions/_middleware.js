// 旧アドレス（nennai-zemi.pages.dev）と www 付きから、正式ドメイン nennainyushi.com へ 301 で転送する。
// ブランチのプレビュー（xxx.nennai-zemi.pages.dev）は転送しない。
const CANONICAL = 'nennainyushi.com';
const FROM = new Set(['nennai-zemi.pages.dev', 'www.nennainyushi.com']);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Search Console の所有権確認ファイルは旧アドレスでもそのまま返す
  if (FROM.has(url.hostname) && !url.pathname.startsWith('/google18011945f0613de2')) {
    url.hostname = CANONICAL;
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
