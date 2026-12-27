import { useState } from 'react'
import { Link } from 'react-router-dom'
import AccountForm from '../components/panel/AccountForm'
import ReviewCard from '../cards/ReviewCard'
import { useAuth } from '../context/AuthContext'
import { useReactionLists } from '../hooks/useReactions'
import { media } from '../data/media'
import { articles } from '../data/articles'
import '../styles/panel.css'

const ROUTES = { film: '/movies', series: '/series', game: '/games' }
const KINDS = { film: 'فیلم', series: 'سریال', game: 'بازی' }

// card link -> card props (likes and saves are stored as links)
const catalog = new Map([
  ...media.map((m) => [
    `${ROUTES[m.kind]}/${m.slug}`,
    { kind: m.kind, image: m.poster, title: m.title, sub: KINDS[m.kind], rating: m.rating ? `⭐ ${m.rating}` : '' },
  ]),
  ...articles.map((a) => [`/articles/${a.slug}`, { kind: 'article', image: a.heroImage, title: a.title, sub: 'مقاله', rating: '' }]),
])

const TABS = [
  { id: 'like', label: 'لایک‌شده‌ها', icon: 'fa-heart', empty: 'هنوز چیزی را لایک نکرده‌اید. روی قلب هر کارت بزنید تا اینجا بیاید.' },
  { id: 'save', label: 'ذخیره‌شده‌ها', icon: 'fa-bookmark', empty: 'هنوز چیزی ذخیره نکرده‌اید. روی نشانک هر کارت بزنید تا اینجا بیاید.' },
]

const FILTERS = [['all', 'همه'], ['film', 'فیلم'], ['series', 'سریال'], ['game', 'بازی'], ['article', 'مقاله']]

export default function Dashboard() {
  const { user } = useAuth()
  const lists = useReactionLists()
  const [tab, setTab] = useState('like')
  const [filter, setFilter] = useState('all')

  // newest first
  const itemsOf = (type) =>
    lists[type]
      .filter((id) => catalog.has(id))
      .map((id) => ({ to: id, ...catalog.get(id) }))
      .reverse()

  const current = TABS.find((t) => t.id === tab)
  const all = current ? itemsOf(tab) : [] // the account tab has no list
  const items = filter === 'all' ? all : all.filter((item) => item.kind === filter)

  return (
    <main className="rz-panel">
      <div className="container">
        <div className="rz-panel-head">
          <div>
            <h1><i className="fas fa-user" aria-hidden="true" /> داشبورد من</h1>
            <p className="rz-muted">سلام {user.name}، لایک‌ها، ذخیره‌ها و حساب شما اینجاست.</p>
          </div>
        </div>

        <div className="rz-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'active' : ''}
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
            >
              <i className={`fas ${t.icon}`} aria-hidden="true" />
              {t.label} ({itemsOf(t.id).length.toLocaleString('fa-IR')})
            </button>
          ))}
          <button
            type="button"
            className={tab === 'account' ? 'active' : ''}
            aria-pressed={tab === 'account'}
            onClick={() => setTab('account')}
          >
            <i className="fas fa-gear" aria-hidden="true" />
            حساب من
          </button>
        </div>

        {!current ? (
          <AccountForm />
        ) : (
          <>
            {all.length > 0 && (
              <div className="rz-filters" style={{ marginBottom: 20 }}>
                {FILTERS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={filter === id ? 'active' : ''}
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {items.length > 0 ? (
              <div className="grid-4">
                {items.map((item) => (
                  <ReviewCard key={item.to} {...item} />
                ))}
              </div>
            ) : all.length > 0 ? (
              <p className="rz-muted">در این دسته چیزی ندارید.</p>
            ) : (
              <div className="rz-box">
                <p>{current.empty}</p>
                <div className="rz-actions">
                  <Link className="rz-btn primary" to="/">رفتن به صفحه اصلی</Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
