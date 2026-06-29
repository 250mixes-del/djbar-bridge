import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'venue',
  title: '店舗',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: '店舗名',
      type: 'string',
      description: '例: DJ BAR Bridge Shinjuku',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'siteId',
      title: 'サイトID',
      type: 'string',
      description: 'デプロイ時の識別子: bridge-shinjuku, bridge-shibuya, djbar-wrep, enter-shibuya',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'domain',
      title: 'ドメイン',
      type: 'string',
      description: '例: djbar-bridge.com/shinjuku',
    }),
    defineField({
      name: 'logo',
      title: 'ロゴ',
      type: 'image',
    }),
    defineField({
      name: 'ogImage',
      title: 'OGP画像',
      type: 'image',
    }),
    defineField({
      name: 'description',
      title: 'サイト説明文',
      type: 'text',
    }),
    defineField({
      name: 'address',
      title: '住所',
      type: 'text',
    }),
    defineField({
      name: 'googleMapsEmbed',
      title: 'Google Maps 埋め込みURL',
      type: 'url',
    }),
    defineField({
      name: 'socialLinks',
      title: 'SNSリンク',
      type: 'object',
      fields: [
        { name: 'twitter', title: 'X (Twitter)', type: 'url' },
        { name: 'facebook', title: 'Facebook', type: 'url' },
        { name: 'instagram', title: 'Instagram', type: 'url' },
      ],
    }),
    defineField({
      name: 'rentalInfo',
      title: 'レンタル情報',
      type: 'array',
      of: [{ type: 'block' }, { type: 'image' }],
    }),
    defineField({
      name: 'recruitInfo',
      title: '採用情報',
      type: 'array',
      of: [{ type: 'block' }, { type: 'image' }],
    }),
    defineField({
      name: 'navLinks',
      title: 'ナビゲーション追加リンク',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', title: 'ラベル', type: 'string' },
            { name: 'url', title: 'URL', type: 'string' },
          ],
        },
      ],
      description: '例: Shibuyaへのリンクなど',
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'siteId' },
  },
})
