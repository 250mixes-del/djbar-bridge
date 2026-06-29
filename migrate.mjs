/**
 * WordPress → Sanity データ移行スクリプト
 * 
 * 使い方:
 *   cd C:\dev\djbar-bridge
 *   node migrate.mjs
 */

const SANITY_PROJECT_ID = 'ww3cl57h'
const SANITY_DATASET = 'production'
const WP_BASE = 'https://djbar-bridge.com/shinjuku'

// Sanity API Token（Sanity管理画面 → API → Tokens で作成）
const SANITY_TOKEN = process.env.SANITY_TOKEN || 'skTpER9BsPUsW0GbVu2GnYauSzSg5ciJqHKYictgtkH0nPeixPejBoPfuSdTmEtqq0H2DZ1whRbI1b5qUr9ZFBa8u2X6jtMdXJDSvs8jYZ7bmKWwHDTlktdtU5FZ2SHeHbkfN4sm1AnY2FJ3ZCj1dyNg6h6PzHcXiF2ptpFCvhD7ijFbS38l'

if (SANITY_TOKEN === 'ここにトークンを貼る') {
  console.error('\n❌ SANITY_TOKEN を設定してください\n')
  process.exit(1)
}

// ── ヘルパー ──

async function fetchJSON(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed: ${url} (${res.status})`)
  return res.json()
}

async function sanityMutate(mutations) {
  const res = await fetch(
    `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/mutate/${SANITY_DATASET}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SANITY_TOKEN}`,
      },
      body: JSON.stringify({ mutations }),
    }
  )
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Sanity error: ${err}`)
  }
  return res.json()
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 96)
}

function makeId(prefix, str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return `${prefix}-${Math.abs(hash).toString(36)}`
}

// ── Step 1: 店舗を作成 ──

async function createVenue() {
  console.log('📍 店舗データを作成中...')
  const venueId = 'venue-bridge-shinjuku'
  await sanityMutate([
    {
      createOrReplace: {
        _id: venueId,
        _type: 'venue',
        name: 'DJ BAR Bridge Shinjuku',
        siteId: 'bridge-shinjuku',
        domain: 'djbar-bridge.com/shinjuku',
        description: '東京の入り口新宿に外国人も日本人も、東京人も地方人も、すべてを受け入れるこの街に、ジャンルの垣根を超えた音楽を新たなる感性で表現し、感動と興奮を呼び覚ますDJ BAR Bridge。',
        address: '〒160-0022\n東京都新宿区新宿２丁目１９−９\n角ビル B1\nKado bldg.B1F, 2-19-9, Shinjuku, Shinjuku-ku, Tokyo 160-0022 Japan',
        googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3240.401224952036!2d139.70518251525908!3d35.69174298019186!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x60188d686f67e809%3A0xa8163e4895f22dff!2zREogQkFSIEJyaWRnZSBTSElOSlVLVSAvIERKIOODkOODvCDjg5bjg6rjg4Pjgrgg5paw5a6_!5e0!3m2!1sja!2sjp!4v1678792028292!5m2!1sja!2sjp',
        socialLinks: {
          twitter: 'https://twitter.com/djbarbridge',
          facebook: 'https://www.facebook.com/profile.php?id=100064154559485',
          instagram: 'https://www.instagram.com/dj_bar_bridge_shinjuku/',
        },
      },
    },
  ])
  console.log('  ✅ 店舗作成完了')
  return venueId
}

// ── Step 2: WordPressからイベント取得 ──

async function fetchEventsFromWP() {
  console.log('\n📅 WordPressからイベントを取得中...')
  const data = await fetchJSON(
    `${WP_BASE}/wp-json/tribe/events/v1/events?per_page=50&page=1&status=publish&start_date=2026-06-27&end_date=2026-07-31`
  )
  const events = data.events || []
  console.log(`  → ${events.length}件のイベントを取得`)
  return events
}

// ── Step 3: アーティスト名を抽出 ──

function extractArtistNames(events) {
  const artistNames = new Set()
  for (const event of events) {
    const title = (event.title?.rendered || event.title || '').replace(/<[^>]*>/g, '').trim()
    if (title.toUpperCase() !== 'CLOSE' && title.toUpperCase() !== 'CLOSED') {
      title.split(/\s*[\/]\s*/).map(n => n.trim()).filter(Boolean).forEach(n => artistNames.add(n))
    }
  }
  console.log(`\n🎧 ${artistNames.size}人のアーティスト名を検出`)
  return artistNames
}

// ── Step 4: アーティストをSanityにインポート（先にやる） ──

async function importArtists(artistNames, venueId) {
  console.log('\n👤 アーティストをインポート中...')
  const mutations = Array.from(artistNames).map((name) => ({
    createOrReplace: {
      _id: makeId('artist', name),
      _type: 'artist',
      name: name,
      slug: { _type: 'slug', current: slugify(name) || name.toLowerCase().replace(/\s+/g, '-') },
      venues: [{ _key: 'v-0', _type: 'reference', _ref: venueId }],
    },
  }))

  for (let i = 0; i < mutations.length; i += 100) {
    const batch = mutations.slice(i, i + 100)
    await sanityMutate(batch)
    console.log(`  ✅ ${Math.min(i + 100, mutations.length)}/${artistNames.size}人 完了`)
  }
}

// ── Step 5: イベントをSanityにインポート ──

async function importEvents(events, venueId) {
  console.log(`\n📥 ${events.length}件のイベントをインポート中...`)

  const mutations = events.map((event) => {
    const title = (event.title?.rendered || event.title || '').replace(/<[^>]*>/g, '').trim()
    const date = event.start_date ? event.start_date.split(' ')[0] : new Date().toISOString().split('T')[0]
    const isClosed = title.toUpperCase() === 'CLOSE' || title.toUpperCase() === 'CLOSED'
    const slug = event.slug || slugify(title)
    const eventId = makeId('event', `${date}-${title}`)

    const lineupNames = isClosed
      ? []
      : title.split(/\s*[\/]\s*/).map(n => n.trim()).filter(Boolean)

    return {
      createOrReplace: {
        _id: eventId,
        _type: 'event',
        date: date,
        title: title,
        slug: { _type: 'slug', current: slug },
        isClosed: isClosed,
        openTime: event.start_date ? event.start_date.split(' ')[1]?.substring(0, 5) : null,
        venue: { _type: 'reference', _ref: venueId },
        lineup: lineupNames.map((name, i) => ({
          _key: `lineup-${i}`,
          artist: { _type: 'reference', _ref: makeId('artist', name) },
        })),
      },
    }
  })

  for (let i = 0; i < mutations.length; i += 100) {
    const batch = mutations.slice(i, i + 100)
    await sanityMutate(batch)
    console.log(`  ✅ ${Math.min(i + 100, mutations.length)}/${events.length}件 完了`)
  }
}

// ── メイン ──

async function main() {
  console.log('🚀 WordPress → Sanity 移行開始\n')
  console.log(`   WordPress: ${WP_BASE}`)
  console.log(`   Sanity:    ${SANITY_PROJECT_ID} / ${SANITY_DATASET}\n`)

  try {
    const venueId = await createVenue()
    const events = await fetchEventsFromWP()
    const artistNames = extractArtistNames(events)
    await importArtists(artistNames, venueId)
    await importEvents(events, venueId)

    console.log(`
╔═══════════════════════════════════════════╗
║  ✅ 移行完了！                            ║
║                                           ║
║  Sanity Studio で確認:                    ║
║  http://localhost:3333                    ║
║                                           ║
║  Next.jsサイトを起動:                     ║
║  cd C:\\dev\\djbar-bridge                  ║
║  npm run dev                              ║
║  → http://localhost:3000 で確認           ║
╚═══════════════════════════════════════════╝
`)
  } catch (e) {
    console.error('❌ エラー:', e.message)
  }
}

main()
