/** WordPress由来のHTMLエンティティとタグをテキストに変換 */
export function cleanText(str: string | null | undefined): string {
  if (!str) return ''
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/<[^>]*>/g, '')
    .trim()
}
