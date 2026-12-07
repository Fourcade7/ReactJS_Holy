import { bookApi } from '../api/books.js'
import { useKeyed } from './hadith.js'

/** Kitob yo'llari: /library/hikam, /library/hikam/12, /library/hikam/p/atamalar,
    betlarga bo'lingan kitobda bob beti: /library/talbis/5/57 */
export const bookPath = (bookId) => `/library/${bookId}`
export const itemPath = (bookId, number) => `/library/${bookId}/${number}`
export const textPagePath = (bookId, slug) => `/library/${bookId}/p/${slug}`
export const bookPagePath = (bookId, number, page) => `/library/${bookId}/${number}/${page}`

/** «12-hikmat» */
export const itemLabel = (book, number) => `${number}-${book.itemName}`

/** Bob asl kitob betlariga bo'lingan bo'lsa (Qurʼondagi sura → betlar kabi): { pages: [{ number, blocks }] } */
export const isPaged = (item) => Array.isArray(item?.pages)

/** Betdagi birinchi sarlavha — betlar ro'yxatida shu bet nimadan boshlanishini ko'rsatish uchun */
export function pageHeading(page) {
  return page.blocks.find((block) => block.type === 'h')?.text ?? null
}

/** Bet matnining boshi (sarlavhasiz betlar uchun) */
export function pageSnippet(page) {
  const text = page.blocks.find((block) => block.type === 'p' || block.type === 'quote')?.text ?? ''
  return text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, '').slice(0, 90)
}

/** Kitob ma'lumoti (books.json dan) va matni (<id>.json) */
export function useBook(id) {
  const { value, error, loading } = useKeyed(id, async () => {
    const [book, content] = await Promise.all([bookApi.get(id), bookApi.content(id)])
    return { book, content }
  })
  return { book: value?.book ?? null, content: value?.content ?? null, error, loading }
}
