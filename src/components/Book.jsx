import { Link } from 'react-router-dom'
import { toggleBookItemRead } from '../lib/bookMarks.js'
import { itemLabel, itemPath } from '../lib/books.js'
import { formatReadAt } from '../lib/xatm.js'
import { ToggleButton } from './HadithReadToggle.jsx'
import TanwirText from './TanwirText.jsx'
import { Card, cn } from './Ui.jsx'

/* Hadis kitoblari sahifasi bilan bir xil to'r */
export const BOOK_GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 min-[75rem]:grid-cols-3'

/* Oyat kartochkalari va ismlar bezagi (TanwirText) qo'llanadigan kitoblar */
const RICH_TEXT_BOOKS = new Set(['tanwir', 'tahajjud', 'kandari', 'mukoshafa', 'talbis'])
/* Ulardan «Muhammad» ismi faqat salavot bilan kelganda ajratiladiganlari (xotira kitobida bu ism boshqa
   odamlarniki ham; Mukoshafat-ul qulubda — Gʻazzoliyning o'z ismi va roviylar; Talbisu Iblisda — roviylar
   va shia imomlari) */
const STRICT_NAME_BOOKS = new Set(['kandari', 'mukoshafa', 'talbis'])

/* Izoh belgisi: matndagi ¹²³ — kichik ustki raqam. Unicode'ning ⁴–⁹ belgilari shriftda bo'lmasligi
   mumkin, shuning uchun oddiy raqam <sup> ichida chiziladi */
const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
function withNoteMarks(text, key) {
  if (!/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(text)) return text
  return text.split(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/).map((piece, index) =>
    index % 2 === 1 ? (
      <sup key={`${key}:${index}`} className="text-accent ml-px text-[0.62em] font-semibold">
        {[...piece].map((char) => SUP_DIGITS.indexOf(char)).join('')}
      </sup>
    ) : (
      piece
    ),
  )
}

/* Ilovadagi Qurʼon matni (public/data/surah) quran.com kodlashida: sukun — U+0652, sokin harf
   belgisi («dumaloq nol») — U+06DF. KFGQPC Hafs shrifti esa sukunni U+06E1, dumaloq nolni U+0652
   deb kutadi — o'girilmasa sukun doiracha, U+06DF esa so'zlar orasida qora nuqta bo'lib chiqadi.
   Oyat matni (ٱ yoki U+06DF bor) shu shriftga moslab o'giriladi; duo va hadis matniga tegilmaydi. */
const toHafsFont = (text) =>
  /[ٱ۟]/.test(text) ? text.replace(/ْ/g, 'ۡ').replace(/۟/g, 'ْ') : text

/**
 * Matndagi «250-hikmatga qarang», «(99, 176–178-hikmatlar)», «30 va 31-hikmatlar» kabi
 * havolalarning har bir raqami o'sha bo'lakni ochadi. Raqam kitobda bo'lmasa — oddiy matn.
 */
export function LinkedText({ text, book }) {
  if (RICH_TEXT_BOOKS.has(book.id)) {
    return (
      <TanwirText text={text} strictNames={STRICT_NAME_BOOKS.has(book.id)}>
        {(piece) => <ItemLinks text={piece} book={book} />}
      </TanwirText>
    )
  }
  return <ItemLinks text={text} book={book} />
}

function ItemLinks({ text, book }) {
  const pattern = new RegExp(
    `\\d+(?:–\\d+)?(?:(?:,\\s*|\\s+va\\s+)\\d+(?:–\\d+)?)*(?=-${book.itemName})`,
    'g',
  )
  const parts = []
  let last = 0
  for (const match of text.matchAll(pattern)) {
    parts.push(withNoteMarks(text.slice(last, match.index), last))
    match[0].split(/(\d+)/).forEach((piece, index) => {
      const number = Number(piece)
      parts.push(
        index % 2 === 1 && number >= 1 && number <= book.totalItems ? (
          <Link
            key={`${match.index}:${index}`}
            to={itemPath(book.id, number)}
            className="text-accent font-semibold hover:underline"
          >
            {piece}
          </Link>
        ) : (
          piece
        ),
      )
    })
    last = match.index + match[0].length
  }
  parts.push(withNoteMarks(text.slice(last), last))
  return parts
}

/** Ro'yxat bandi: matn yoki { text, items } — ichki ro'yxati bor band */
function ListItem({ item, book }) {
  if (typeof item === 'string') {
    return (
      <li className="pl-1 whitespace-pre-line">
        <LinkedText text={item} book={book} />
      </li>
    )
  }
  return (
    <li className="pl-1">
      <LinkedText text={item.text} book={book} />
      <ul className="mt-1 list-[circle] space-y-1 pl-6">
        {item.items.map((text) => (
          <li key={text} className="pl-1">
            <LinkedText text={text} book={book} />
          </li>
        ))}
      </ul>
    </li>
  )
}

function Block({ block, book, Heading }) {
  switch (block.type) {
    case 'section':
      return (
        <h2 className="border-line text-accent mt-8 border-t pt-6 text-xs font-bold tracking-[0.12em] uppercase first:mt-0 first:border-t-0 first:pt-0">
          {block.text}
        </h2>
      )
    case 'h':
      return <Heading className="text-ink txt-uz-heading pt-3 font-bold tracking-tight">{block.text}</Heading>
    case 'quote':
      /* Sheʼr: har qator — alohida misra; sigʻmagan misraning davomi ichkariroqdan boshlanadi.
         Misralar kenglik bo'ylab cho'zilmaydi — chapga tekis. Bo'sh qator — baytlar orasidagi bo'shliq */
      return (
        <blockquote className="border-accent/60 txt-uz text-ink border-l-2 pl-4 text-left">
          {block.text.split('\n').map((line, index) =>
            line ? (
              <span key={index} className="block pl-5 -indent-5">
                <LinkedText text={line} book={book} />
              </span>
            ) : (
              <span key={index} className="block h-3" aria-hidden="true" />
            ),
          )}
        </blockquote>
      )
    case 'arabic':
      /* Oyat yoki duoning arabcha matni — markazda, arabcha matn o'lchami sozlamasiga bog'liq */
      return (
        <p lang="ar" dir="rtl" className="arabic-hadith txt-arabic text-ink text-center!">
          {toHafsFont(block.text)}
        </p>
      )
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul'
      return (
        <List
          start={block.start}
          className={cn(
            'txt-uz text-ink-soft marker:text-ink-faint space-y-1 pl-6',
            block.ordered ? 'list-decimal' : 'list-disc',
          )}
        >
          {block.items.map((item, index) => (
            <ListItem key={index} item={item} book={book} />
          ))}
        </List>
      )
    }
    case 'pagebreak':
      /* Asl kitobda yangi bet shu yerdan boshlanadi (Soʻzboshi kabi matn sahifalarida) */
      return (
        <div className="relative flex items-center justify-center py-1" aria-label={`${block.number}-bet`}>
          <span className="bg-line absolute inset-x-0 h-px" />
          <span className="bg-bg text-ink-faint relative px-3 text-[12px] font-semibold tabular-nums">
            {block.number}-bet
          </span>
        </div>
      )
    case 'notes':
      /* Bob oxiridagi izohlar (rivoyat manbalari): raqami matndagi ustki belgiga mos */
      return (
        <aside className="border-line mt-8 border-t pt-5">
          <p className="text-accent mb-2 text-[11px] font-bold tracking-[0.12em] uppercase">Izohlar</p>
          <ol className="txt-uz-sub text-ink-faint space-y-0.5 text-left!">
            {block.items.map(({ n, text }) => (
              <li key={n} className="grid grid-cols-[2.25rem_1fr] gap-1">
                <span className="text-ink-soft font-semibold tabular-nums">{n}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </aside>
      )
    case 'terms':
      return (
        <Card className="overflow-hidden">
          <dl className="divide-line divide-y">
            {block.items.map(({ term, text }) => (
              <div key={term} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4 sm:px-5">
                <dt className="text-ink font-bold">{term}</dt>
                <dd className="txt-uz-sub text-ink-soft">
                  <LinkedText text={text} book={book} />
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )
    default:
      return (
        <p className="txt-uz text-ink-soft whitespace-pre-line">
          <LinkedText text={block.text} book={book} />
        </p>
      )
  }
}

/**
 * Kitob matni (Muqaddima, Atamalar lug'ati, bob): bloklar ketma-ketligi.
 * { type: "section" | "h" | "p" | "quote" | "arabic", text } — section: «Qisqacha mazmun», «Sharh» kabi asosiy qism;
 * arabic — oyat yoki duoning arabcha matni;
 * { type: "list", ordered?, start?, items } — band matn yoki { text, items }; { type: "terms", items: [{ term, text }] };
 * { type: "notes", items: [{ n, text }] } — bet yoki bob ostidagi izohlar (matnda ¹² kabi ustki raqam bilan belgilanadi);
 * { type: "pagebreak", number } — asl kitobdagi yangi bet boshi.
 * Matndagi "\n" — paragraf ichidagi yangi qator (PDF'dagi kabi), quote'da — sheʼr misrasi (bo'sh qator — baytlar orasi).
 */
export function BookBlocks({ blocks, book }) {
  /* Asosiy qismlar bo'lsa, ichidagi sarlavhalar bir daraja pastda */
  const Heading = blocks.some((block) => block.type === 'section') ? 'h3' : 'h2'
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => (
        <Block key={index} block={block} book={book} Heading={Heading} />
      ))}
    </div>
  )
}

/** Bitta bo'lakni (hikmatni) o'qildi deb belgilash — hadislardagi doiracha */
export function BookItemReadToggle({ book, number, readAt, className }) {
  const done = Boolean(readAt)
  const label = itemLabel(book, number)

  return (
    <ToggleButton
      done={done}
      onToggle={() => toggleBookItemRead(book.id, number)}
      title={done ? `Oʻqildi · ${formatReadAt(readAt)} — belgini olib tashlash` : 'Oʻqildi deb belgilash'}
      label={done ? `${label} belgisini olib tashlash` : `${label}ni oʻqildi deb belgilash`}
      className={className}
    />
  )
}
