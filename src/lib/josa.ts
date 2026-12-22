/** 마지막 글자 받침에 따라 은/는 등 조사 고르기 */
export function josa(word: string, withBatchim: string, without: string): string {
  const last = word.trim().replace(/[^가-힣0-9a-zA-Z]+$/, '').slice(-1)
  if (!last) return without
  const code = last.charCodeAt(0)
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0 ? withBatchim : without
  return without
}
