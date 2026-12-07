import { Link, useParams } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import { BOOK_GRID, BookItemReadToggle } from '../components/Book.jsx'
import { READ_ROW, READ_TILE, ReadStatusBadge, ToggleButton } from '../components/HadithReadToggle.jsx'
import { Alert, Badge, Card, Diamond, Skeleton, cn } from '../components/Ui.jsx'
import { LIST_BOX, rowClass, useListView, ViewToggle } from '../components/ViewToggle.jsx'
import {
  bookItemKey,
  bookPageKey,
  bookReadStatus,
  pagesReadStatus,
  readBookLastPage,
  setBookPagesRead,
  useBookMarks,
} from '../lib/bookMarks.js'
import { bookPagePath, isPaged, itemLabel, itemPath, textPagePath, useBook } from '../lib/books.js'

/** Bo'lak holati: oddiy bo'lakda — o'qilgan vaqti, betlarga bo'lingan bobda — betlar soni */
function itemStatus(book, item, marks) {
  if (isPaged(item)) return pagesReadStatus(marks, book.id, item.pages)
  const readAt = marks[bookItemKey(book.id, item.number)]
  return { readAt, done: Boolean(readAt) }
}

/** Bo'lak belgisi: bobda — hamma betlarini birdan belgilaydi (bir qismi belgilangan bo'lsa — yarim) */
function ItemToggle({ book, item, status, className }) {
  if (!isPaged(item)) {
    return <BookItemReadToggle book={book} number={item.number} readAt={status.readAt} className={className} />
  }
  const label = itemLabel(book, item.number)
  return (
    <ToggleButton
      done={status.done}
      partial={status.read > 0}
      onToggle={() =>
        setBookPagesRead(
          book.id,
          item.pages.map((page) => page.number),
          !status.done,
        )
      }
      title={
        status.done
          ? `Belgilarni olib tashlash (${status.total} bet)`
          : `Butun bobni oʻqildi deb belgilash (${status.total} bet)`
      }
      label={status.done ? `${label} belgilarini olib tashlash` : `${label}ni oʻqildi deb belgilash`}
      className={className}
    />
  )
}

/* Bobdagi o'qilgan betlar — «3/5 bet oʻqildi» */
function PagesProgress({ status, className }) {
  if (!status.total || !status.read || status.done) return null
  return (
    <span className={cn('font-semibold text-emerald-500 tabular-nums', className)}>
      {status.read}/{status.total} bet oʻqildi
    </span>
  )
}

function GridSkeleton() {
  return (
    <div className={BOOK_GRID}>
      {Array.from({ length: 9 }).map((_, index) => (
        <Skeleton key={index} className="h-[104px]" />
      ))}
    </div>
  )
}

/** Kitob haqida: nomi, muallifi, tavsifi, belgilar va «davom etish» — HadithBookInfo kabi */
function BookInfo({ book, status, resume }) {
  return (
    <Card className="animate-rise mb-6 p-5 sm:p-6">
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h1 className="font-display text-ink text-3xl tracking-tight">{book.nameUz}</h1>
          <p className="text-ink-faint mt-1 text-sm">
            {book.authorUz}
            {book.subtitleUz ? ` · ${book.subtitleUz}` : null}
          </p>
        </div>
        <span lang="ar" dir="rtl" className="arabic-hadith text-accent text-3xl leading-snug">
          {book.nameArabic}
        </span>
      </div>

      {book.descriptionUz ? (
        <p className="text-ink-soft mt-4 max-w-4xl text-justify text-[15px] leading-relaxed">
          {book.descriptionUz}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge>
          {book.totalItems} ta {book.itemName}
          {book.totalPages ? ` · ${book.totalPages} bet` : null}
        </Badge>
        <ReadStatusBadge status={status} itemName={status.unit} />
        {/* Qolgan joy — 264 ta hikmat yoki 430 bet ichidan qidirmaslik uchun */}
        {resume ? (
          <Link
            to={resume.to}
            className="bg-accent hover:bg-accent/90 ml-auto inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold text-white transition-colors"
          >
            {resume.label}
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        ) : null}
      </div>
    </Card>
  )
}

/** Muqaddima, Atamalar lug'ati kabi matn sahifalariga havolalar */
function TextPageLinks({ book, pages }) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {pages.map((page) => (
        <Link key={page.slug} to={textPagePath(book.id, page.slug)} className="group">
          <Card className="group-hover:border-accent/50 flex h-full items-center gap-3 p-4 transition-colors">
            <span className="bg-surface-2 text-accent flex h-10 w-10 flex-none items-center justify-center rounded-md">
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-ink group-hover:text-accent block font-bold transition-colors">
                {page.title}
              </span>
              <span className="text-ink-faint block truncate text-[13px]">{page.summaryUz}</span>
            </span>
          </Card>
        </Link>
      ))}
    </div>
  )
}

function ItemTile({ book, item, index, marks }) {
  const status = itemStatus(book, item, marks)
  return (
    <Link
      to={itemPath(book.id, item.number)}
      className="animate-rise"
      style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
    >
      <Card
        className={cn(
          'group hover:border-accent/50 relative flex h-full items-start gap-3 p-4 transition-colors',
          status.done && READ_TILE,
        )}
      >
        <ItemToggle book={book} item={item} status={status} />
        <Diamond className="group-hover:bg-accent/15">{item.number}</Diamond>

        <div className="min-w-0 flex-1 pr-4">
          {/* Bobda — nomi va mundarijadagi qisqa tavsifi, hikmatda — matnining boshi */}
          <p className="text-ink line-clamp-3 text-[14px] leading-snug font-semibold">
            {item.title ?? item.text}
          </p>
          {item.summaryUz ? (
            <p className="text-ink-faint mt-1 line-clamp-2 text-[13px] leading-snug">{item.summaryUz}</p>
          ) : null}
          <PagesProgress status={status} className="mt-1 block text-[12px]" />
          {item.commentary ? <Badge className="mt-2">Sharh bilan</Badge> : null}
        </div>
      </Card>
    </Link>
  )
}

/** Jadval uslubidagi ro'yxat: belgi · raqam · matn boshi (bob nomi va tavsifi) · sharh */
function ItemList({ book, items, marks }) {
  return (
    <div className={LIST_BOX}>
      {items.map((item, index) => {
        const status = itemStatus(book, item, marks)
        return (
          <Link
            key={item.number}
            to={itemPath(book.id, item.number)}
            className={cn(
              rowClass(index),
              'grid grid-cols-[1.5rem_2.5rem_1fr] items-center gap-3 px-4 py-2.5 sm:grid-cols-[1.5rem_2.5rem_1fr_auto]',
              status.done && READ_ROW,
            )}
          >
            <ItemToggle book={book} item={item} status={status} className="justify-self-center" />
            <span className="text-ink-faint text-sm font-semibold tabular-nums">{item.number}</span>
            <span className="min-w-0">
              <span className="text-ink group-hover:text-accent block truncate text-[15px] font-medium transition-colors">
                {item.title ?? item.text}
              </span>
              {item.summaryUz ? (
                <span className="text-ink-faint block truncate text-xs">{item.summaryUz}</span>
              ) : null}
            </span>
            <span className="hidden sm:block">
              {item.commentary ? <Badge>Sharh</Badge> : null}
              <PagesProgress status={status} className="text-xs" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}

/**
 * «Davom etish» qayerga olib boradi: betlarga bo'lingan kitobda — oxirgi ochilgan bet, bo'lmasa
 * birinchi o'qilmagan bet; oddiy kitobda — birinchi belgilanmagan bo'lak
 */
function resumeTarget(book, items, marks, status) {
  if (book.totalPages) {
    const last = readBookLastPage(book.id)
    const lastItem = last ? items.find((item) => item.number === last.item && isPaged(item)) : null
    if (lastItem?.pages.some((page) => page.number === last.page)) {
      return { label: `Davom etish · ${last.page}-bet`, to: bookPagePath(book.id, last.item, last.page) }
    }
    for (const item of items.filter(isPaged)) {
      const page = item.pages.find((entry) => !marks[bookPageKey(book.id, entry.number)])
      if (page) {
        return {
          label: status.read ? `Davom etish · ${page.number}-bet` : 'Oʻqishni boshlash',
          to: bookPagePath(book.id, item.number, page.number),
        }
      }
    }
    return null
  }
  const nextUnread = items.find((item) => !marks[bookItemKey(book.id, item.number)])
  if (!nextUnread) return null
  return {
    label: status.read ? `Davom etish · ${itemLabel(book, nextUnread.number)}` : 'Oʻqishni boshlash',
    to: itemPath(book.id, nextUnread.number),
  }
}

/** /library/:id — kitob haqida, matn sahifalari va bo'laklar (hikmatlar, boblar) to'ri */
export default function LibraryBookPage() {
  const { id } = useParams()
  const { book, content, error, loading } = useBook(id)
  const [view, changeView] = useListView()
  const marks = useBookMarks()

  if (error) {
    return (
      <div className="space-y-4">
        <Alert>{error}</Alert>
        <Link to="/library" className="text-accent text-sm font-semibold">
          ← Kitoblar
        </Link>
      </div>
    )
  }
  if (loading) return <GridSkeleton />

  const { items, pages } = content
  const status = bookReadStatus(marks, book)

  return (
    <>
      <BackLink to="/library" label="Kitoblar" />
      <BookInfo book={book} status={status} resume={resumeTarget(book, items, marks, status)} />

      {book.noteUz ? (
        <div className="mb-6">
          <Alert tone="notice">{book.noteUz}</Alert>
        </div>
      ) : null}

      {pages.length ? <TextPageLinks book={book} pages={pages} /> : null}

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-ink text-lg font-bold tracking-tight">
          {book.itemsTitleUz}
          <span className="text-ink-faint ml-2 text-sm font-semibold tabular-nums">{items.length}</span>
        </h2>
        <ViewToggle view={view} onChange={changeView} />
      </div>

      {view === 'list' ? (
        <ItemList book={book} items={items} marks={marks} />
      ) : (
        <div className={BOOK_GRID}>
          {items.map((item, index) => (
            <ItemTile key={item.number} book={book} item={item} index={index} marks={marks} />
          ))}
        </div>
      )}
    </>
  )
}
