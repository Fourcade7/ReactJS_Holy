import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import { BookBlocks } from '../components/Book.jsx'
import { ReadMarkButton } from '../components/PageReadMark.jsx'
import { ReaderPager } from '../components/Quran.jsx'
import { Alert, Card, Diamond, Loader } from '../components/Ui.jsx'
import {
  bookPageKey,
  saveBookLastPage,
  toggleBookPageRead,
  useBookMarks,
} from '../lib/bookMarks.js'
import { bookPagePath, bookPath, isPaged, itemLabel, itemPath, textPagePath, useBook } from '../lib/books.js'
import { readingWidth } from '../lib/display.js'

/**
 * /library/:id/:number/:page — betlarga bo'lingan bobning bitta beti (Qurʼon sahifasi kabi).
 * Oldingi / keyingi bet bob chegarasidan o'tib, qo'shni bobga davom etadi (← → tugmalari ham).
 */
export default function LibraryPageReadPage() {
  const { id, number, page: pageParam } = useParams()
  const { book, content, error, loading } = useBook(id)
  const marks = useBookMarks()

  /* Keyingi betga o'tganda sahifa boshidan ko'rsatiladi */
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [id, number, pageParam])

  const items = content?.items ?? []
  const item = items.find((entry) => String(entry.number) === number)
  const pageIndex = isPaged(item) ? item.pages.findIndex((entry) => String(entry.number) === pageParam) : -1
  const page = pageIndex >= 0 ? item.pages[pageIndex] : null

  /* Kitobda qayerda to'xtalgani — kitob va bob sahifasidagi «Davom etish» shu betga olib boradi */
  useEffect(() => {
    if (page) saveBookLastPage(id, item.number, page.number)
  }, [id, item, page])

  if (error) return <Alert>{error}</Alert>
  if (loading) return <Loader rows={3} />

  if (!page) {
    return (
      <div className="space-y-4">
        <Alert>{`${pageParam}-bet topilmadi`}</Alert>
        <Link to={item ? itemPath(id, item.number) : bookPath(id)} className="text-accent text-sm font-semibold">
          ← {item ? itemLabel(book, item.number) : book.nameUz}
        </Link>
      </div>
    )
  }

  /* Hamma boblarning betlari ketma-ket — oldingi / keyingi bet uchun */
  const flat = items.filter(isPaged).flatMap((entry) => entry.pages.map((p) => ({ item: entry, page: p })))
  const flatIndex = flat.findIndex((entry) => entry.item === item && entry.page === page)
  const before = flat[flatIndex - 1]
  const after = flat[flatIndex + 1]
  const lastText = content.pages.at(-1)
  const prev = before
    ? { label: 'Oldingi bet', to: bookPagePath(id, before.item.number, before.page.number) }
    : lastText
      ? { label: lastText.title, to: textPagePath(id, lastText.slug) }
      : null
  const next = after ? { label: 'Keyingi bet', to: bookPagePath(id, after.item.number, after.page.number) } : null
  const readAt = marks[bookPageKey(id, page.number)]

  return (
    <div className="mx-auto w-full" style={readingWidth(52)}>
      <div className="text-ink-faint mb-6 flex items-center justify-center gap-2 text-sm">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" />
        </svg>
        <span className="text-ink font-semibold tabular-nums">{page.number}-bet</span>
        <span>
          {itemLabel(book, item.number)} · {pageIndex + 1}/{item.pages.length}
        </span>
      </div>

      <BackLink to={itemPath(id, item.number)} label={`${itemLabel(book, item.number)} betlari`} />

      {/* Bobning birinchi beti — bob sarlavhasi bilan (sura boshidagi kabi) */}
      {pageIndex === 0 ? (
        <Card className="mb-5 flex items-center gap-5 p-5 sm:p-6">
          <Diamond>{item.number}</Diamond>
          <div className="min-w-0">
            <p className="text-ink-faint text-[13px] font-semibold">
              {itemLabel(book, item.number)} · {book.nameUz}
            </p>
            <h1 className="font-display text-ink mt-1 text-2xl leading-tight tracking-tight sm:text-3xl">
              {item.title}
            </h1>
          </div>
        </Card>
      ) : null}

      <Card key={page.number} className="animate-rise px-5 py-8 sm:px-8 sm:py-10">
        <BookBlocks blocks={page.blocks} book={book} />
      </Card>

      <ReadMarkButton readAt={readAt} onToggle={() => toggleBookPageRead(id, page.number)} />

      <ReaderPager keyboard label={`${page.number}-bet`} prev={prev} next={next} />
    </div>
  )
}
