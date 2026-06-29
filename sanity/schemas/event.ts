import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'event',
  title: 'イベント',
  type: 'document',
  fields: [
    defineField({
      name: 'date',
      title: '日付',
      type: 'date',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'タイトル（DJ名など）',
      type: 'string',
      description: '例: SHOWHEY / CALPISS / Shintaro Iizuka',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'サブタイトル',
      type: 'string',
      description: '例: Shintaro Iizuka Birthday Bash',
    }),
    defineField({
      name: 'slug',
      title: 'URL スラッグ',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isClosed',
      title: 'CLOSE（休業日）',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'bannerImage',
      title: 'バナー画像',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'eyecatchImage',
      title: 'アイキャッチ画像',
      type: 'image',
      options: { hotspot: true },
    }),
defineField({
      name: 'lineup',
      title: 'Line Up',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'artist',
              title: 'アーティスト',
              type: 'reference',
              to: [{ type: 'artist' }],
            },
            { name: 'note', title: '備考（ゲスト等）', type: 'string' },
          ],
          preview: {
            select: { title: 'artist.name', subtitle: 'note', media: 'artist.photo' },
          },
        },
      ],
    }),
    defineField({
      name: 'openTime',
      title: 'OPEN 時間',
      type: 'string',
      description: '例: 21:00',
    }),
    defineField({
      name: 'doorPrice',
      title: 'DOOR 料金',
      type: 'string',
      description: '例: ¥1500 | U-23 ¥1000',
    }),
    defineField({
      name: 'genre',
      title: 'GENRE',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: '詳細説明',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'venue',
      title: '店舗',
      type: 'reference',
      to: [{ type: 'venue' }],
      validation: (Rule) => Rule.required(),
    }),
  ],
  orderings: [
    {
      title: '日付（新しい順）',
      name: 'dateDesc',
      by: [{ field: 'date', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      date: 'date',
      isClosed: 'isClosed',
      media: 'eyecatchImage',
    },
    prepare({ title, date, isClosed, media }) {
      return {
        title: isClosed ? '🚫 CLOSE' : title,
        subtitle: date,
        media,
      }
    },
  },
})
