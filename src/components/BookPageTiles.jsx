import { Link } from 'react-router-dom'
import { bookPageKey, toggleBookPageRead } from '../lib/bookMarks.js'
import { bookPagePath, pageHeading, pageSnippet } from '../lib/books.js'
import { formatReadAt } from '../lib/xatm.js'
import { READ_ROW, READ_TILE, ToggleButton } from './HadithReadToggle.jsx'
import { Card, cn } from './Ui.jsx'
import { LIST_BOX, rowClass } from './ViewToggle.jsx'

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'

/* Oxirgi ochilgan bet — «shu yerda to'xtagansiz» */
const CURRENT_TILE = 'border-accent! ring-accent/30 ring-2'

function PageToggle({ book, page, readAt, className }) {
  return (
    <ToggleButton
      done={Boolean(readAt)}
      onToggle={() => toggleBookPageRead(book.id, page.number)}
      title={readAt ? `Oʻqildi · ${formatReadAt(readAt)} — belgini olib tashlash` : 'Oʻqildi deb belgilash'}
      label={readAt ? `${page.number}-bet belgisini olib tashlash` : `${page.number}-betni oʻqildi deb belgilash`}
      className={className}
    />
  )
}

/* Bet nimadan boshlanadi: yangi sarlavha (ajralib turadi) yoki matnning boshi (xira) */
function PageLabel({ page, className }) {
  const heading = pageHeading(page)
  return heading ? (
    <span className={cn('text-accent font-semibold', className)} title={heading}>
      ✦ {heading}
    </span>
  ) : (
    <span className={cn('text-ink-faint', className)}>{pageSnippet(page)}…</span>
  )
}

/**
 * Bob betlari katak yoki ro'yxat ko'rinishida (Qurʼondagi sura betlari kabi).
 * currentPage — kitobda oxirgi ochilgan bet (shu bobda bo'lsa ajratib ko'rsatiladi).
 */
export default function BookPageTiles({ view, book, item, marks, currentPage }) {
  if (view === 'list') {
    return (
      <div className={LIST_BOX}>
        {item.pages.map((page, index) => {
          const readAt = marks[bookPageKey(book.id, page.number)]
          return (
            <Link
              key={page.number}
              to={bookPagePath(book.id, item.number, page.number)}
              className={cn(
                rowClass(index),
                'grid grid-cols-[1.5rem_3rem_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 sm:grid-cols-[1.5rem_3rem_minmax(0,1fr)_7.5rem]',
                readAt && READ_ROW,
                page.number === currentPage && 'shadow-[inset_3px_0_0_var(--color-accent)]',
              )}
            >
              <PageToggle book={book} page={page} readAt={readAt} className="justify-self-center" />
              <span className="text-ink group-hover:text-accent text-[15px] font-bold tabular-nums transition-colors">
                {page.number}
              </span>
              <PageLabel page={page} className="block truncate text-[13px]" />
              <span className="hidden text-right text-[11px] font-medium text-emerald-500 tabular-nums sm:block">
                {readAt ? formatReadAt(readAt) : page.number === currentPage ? (
                  <span className="text-accent">Shu yerdasiz</span>
                ) : null}
              </span>
            </Link>
          )
        })}
      </div>
    )
  }

  return (
    <div className={GRID}>
      {item.pages.map((page, index) => {
        const readAt = marks[bookPageKey(book.id, page.number)]
        return (
          <Link
            key={page.number}
            to={bookPagePath(book.id, item.number, page.number)}
            className="animate-rise"
            style={{ animationDelay: `${Math.min(index, 20) * 20}ms` }}
          >
            <Card
              className={cn(
                'group hover:border-accent/50 relative flex h-full flex-col gap-1 p-3.5 pt-3 transition-colors',
                readAt && READ_TILE,
                page.number === currentPage && CURRENT_TILE,
              )}
            >
              <PageToggle book={book} page={page} readAt={readAt} />
              <span className="text-ink group-hover:text-accent text-xl font-bold tabular-nums transition-colors">
                {page.number}
                <span className="text-ink-faint ml-1 text-[11px] font-semibold">-bet</span>
              </span>
              <PageLabel page={page} className="line-clamp-2 text-[11.5px] leading-snug" />
              {readAt ? (
                <span className="mt-auto text-[10px] font-medium text-emerald-500 tabular-nums">
                  {formatReadAt(readAt)}
                </span>
              ) : page.number === currentPage ? (
                <span className="text-accent mt-auto text-[10px] font-semibold">Shu yerdasiz</span>
              ) : null}
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
