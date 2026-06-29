/**
 * WP→Sanity 画像インポートスクリプト
 * 使い方:
 *   1. .env.local に SANITY_API_TOKEN=sk-xxx を追加
 *   2. node scripts/import-images.mjs
 */

import { createClient } from 'next-sanity'

const PROJECT_ID = 'ww3cl57h'
const DATASET = 'production'
const TOKEN = process.env.SANITY_TOKEN || 'skTpER9BsPUsW0GbVu2GnYauSzSg5ciJqHKYictgtkH0nPeixPejBoPfuSdTmEtqq0H2DZ1whRbI1b5qUr9ZFBa8u2X6jtMdXJDSvs8jYZ7bmKWwHDTlktdtU5FZ2SHeHbkfN4sm1AnY2FJ3ZCj1dyNg6h6PzHcXiF2ptpFCvhD7ijFbS38l'

const client = createClient({
  projectId: PROJECT_ID,
  dataset: DATASET,
  apiVersion: '2024-01-01',
  useCdn: false,
  token: TOKEN,
})

const WP_API = 'https://djbar-bridge.com/shinjuku/wp-json/tribe/events/v1/events'
const GENERIC_IMG = 'bridge_botton_shinjuku.png'

async function fetchWpEvents(startDate, endDate) {
  const events = []
  let page = 1
  while (true) {
    const url = `${WP_API}?per_page=100&start_date=${startDate}&end_date=${endDate}&page=${page}`
    const res = await fetch(url)
    const data = await res.json()
    if (!data.events || data.events.length === 0) break
    events.push(...data.events)
    if (page >= (data.total_pages || 1)) break
    page++
  }
  return events
}

async function downloadImage(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download failed: ${res.status} ${url}`)
  const buffer = await res.arrayBuffer()
  return Buffer.from(buffer)
}

async function main() {
  // Sanityのイベント一覧取得
  console.log('📋 Sanityイベントを取得中...')
  const sanityEvents = await client.fetch(
    '*[_type == "event"] | order(date asc) { _id, date, title, isClosed, eyecatchImage, bannerImage }'
  )
  console.log(`   ${sanityEvents.length}件のイベント`)

  const dates = sanityEvents.map(e => e.date).sort()
  const startDate = dates[0]
  const endDate = dates[dates.length - 1]

  // WPイベント取得
  console.log(`\n🌐 WPイベントを取得中 (${startDate} ～ ${endDate})...`)
  const wpEvents = await fetchWpEvents(startDate, endDate + 'T23:59:59')
  console.log(`   ${wpEvents.length}件のWPイベント`)

  // 日付でインデックス化（同日に複数ある場合は最初のものを使用）
  const wpByDate = {}
  wpEvents.forEach(e => {
    const date = e.start_date.split(' ')[0]
    if (!wpByDate[date]) wpByDate[date] = e
  })

  // マッチングして画像をインポート
  let imported = 0
  let skipped = 0

  for (const sanityEvent of sanityEvents) {
    const wp = wpByDate[sanityEvent.date]

    if (!wp) {
      console.log(`  ⏭️  ${sanityEvent.date} - WPイベントなし`)
      skipped++
      continue
    }

    const imgUrl = wp.image?.url
    if (!imgUrl) {
      console.log(`  ⏭️  ${sanityEvent.date} - 画像なし`)
      skipped++
      continue
    }

    // 既にeyecatchImageがある場合はスキップ
    if (sanityEvent.eyecatchImage?.asset?._ref) {
      console.log(`  ✅  ${sanityEvent.date} - 既にインポート済み`)
      skipped++
      continue
    }

    // CLOSEイベントのジェネリック画像はスキップ
    const filename = imgUrl.split('/').pop()
    if (filename === GENERIC_IMG) {
      console.log(`  ⏭️  ${sanityEvent.date} - プレースホルダー画像をスキップ`)
      skipped++
      continue
    }

    try {
      process.stdout.write(`  ⬇️  ${sanityEvent.date} ${filename} ... `)
      const buffer = await downloadImage(imgUrl)

      // Content-Typeを拡張子から判定
      const ext = filename.split('.').pop()?.toLowerCase()
      const mimeMap = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' }
      const contentType = mimeMap[ext] || 'image/jpeg'

      // Sanityにアップロード
      const asset = await client.assets.upload('image', buffer, { filename, contentType })

      const imageRef = {
        _type: 'image',
        asset: { _type: 'reference', _ref: asset._id }
      }

      // イベントドキュメントを更新
      await client.patch(sanityEvent._id)
        .set({ eyecatchImage: imageRef, bannerImage: imageRef })
        .commit()

      console.log(`✅ ${asset._id}`)
      imported++

      // レート制限対策
      await new Promise(r => setTimeout(r, 200))

    } catch (err) {
      console.log(`❌ ${err.message}`)
    }
  }

  console.log(`\n🎉 完了: ${imported}件インポート, ${skipped}件スキップ`)
}

main().catch(console.error)
