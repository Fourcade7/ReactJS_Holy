import { createMarkStore } from './markStore.js'

/* O'qildi deb belgilangan kitob bo'laklari (hikmatlar …): { "hikam:12": 1758300000000, … }.
   Betlarga bo'lingan kitoblarda (Talbisu Iblis) — har bir bet: { "talbis:p28": … }.
   Hadis belgilaridan alohida saqlanadi; xatm va statistikaga qo'shilmaydi */
const store = createMarkStore('read-books')

export const bookItemKey = (bookId, number) => `${bookId}:${number}`
export const bookPageKey = (bookId, page) => `${bookId}:p${page}`

/** Bo'lakni o'qildi deb belgilaydi yoki belgini olib tashlaydi */
export function toggleBookItemRead(bookId, number) {
  const key = bookItemKey(bookId, number)
  const next = { ...store.read() }
  if (next[key]) delete next[key]
  else next[key] = Date.now()
  store.write(next)
}

/** Kitob betini o'qildi deb belgilaydi yoki belgini olib tashlaydi */
export function toggleBookPageRead(bookId, page) {
  const key = bookPageKey(bookId, page)
  const next = { ...store.read() }
  if (next[key]) delete next[key]
  else next[key] = Date.now()
  store.write(next)
}

/** Bobning hamma betlarini birdan belgilash yoki belgilarni olib tashlash */
export function setBookPagesRead(bookId, pages, done) {
  const next = { ...store.read() }
  const now = Date.now()
  for (const page of pages) {
    const key = bookPageKey(bookId, page)
    if (done) next[key] ??= now
    else delete next[key]
  }
  store.write(next)
}

/** Bobdagi betlar holati: { read, total, done } */
export function pagesReadStatus(marks, bookId, pages) {
  const read = pages.filter((page) => marks[bookPageKey(bookId, page.number)]).length
  return { read, total: pages.length, done: read > 0 && read >= pages.length }
}

/** Butun kitob holati: { read, total, done, unit } — betlarga bo'lingan kitobda betlar sanaladi */
export function bookReadStatus(marks, book) {
  if (book.totalPages) {
    const prefix = `${book.id}:p`
    const read = Object.keys(marks).filter((key) => key.startsWith(prefix)).length
    return { read, total: book.totalPages, done: read >= book.totalPages, unit: 'bet' }
  }
  const prefix = `${book.id}:`
  const read = Object.keys(marks).filter((key) => key.startsWith(prefix)).length
  return { read, total: book.totalItems, done: read >= book.totalItems, unit: book.itemName }
}

export const useBookMarks = store.useMarks

/* Har bir kitobda oxirgi ochilgan bet — «Davom etish» shu betga olib boradi:
   { "talbis": { item: 5, page: 57, at } } (Qurʼondagi umumiy «Davom etish»ga aralashmaydi) */
const LAST_PAGE_KEY = 'book-last-page'

function readLastPages() {
  try {
    const value = JSON.parse(localStorage.getItem(LAST_PAGE_KEY))
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

export function readBookLastPage(bookId) {
  const value = readLastPages()[bookId]
  return value?.item && value?.page ? value : null
}

export function saveBookLastPage(bookId, item, page) {
  const all = readLastPages()
  if (all[bookId]?.item === item && all[bookId]?.page === page) return
  all[bookId] = { item, page, at: Date.now() }
  try {
    localStorage.setItem(LAST_PAGE_KEY, JSON.stringify(all))
  } catch {
    /* private rejim — eslab qolmasdan davom etamiz */
  }
}
