// Tify resolves its translations directory from import.meta.url. The embed build is a classic
// script, where a literal import.meta is a syntax error, so swap it for the document URL there.
export function tifyClassicScript() {
  return {
    name: 'tify-classic-script',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/tify/') || !code.includes('import.meta')) return null
      return { code: code.replaceAll('import.meta', '{ url: document.baseURI }'), map: null }
    },
  }
}
