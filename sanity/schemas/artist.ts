import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'artist',
  title: 'アーティスト',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'アーティスト名',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL スラッグ',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'photo',
      title: '写真',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'bio',
      title: 'プロフィール',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'socialLinks',
      title: 'SNSリンク',
      type: 'object',
      fields: [
        { name: 'twitter', title: 'X (Twitter)', type: 'url' },
        { name: 'instagram', title: 'Instagram', type: 'url' },
        { name: 'soundcloud', title: 'SoundCloud', type: 'url' },
        { name: 'mixcloud', title: 'Mixcloud', type: 'url' },
      ],
    }),
    defineField({
      name: 'venues',
      title: '所属店舗',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'venue' }] }],
    }),
  ],
  orderings: [
    {
      title: '名前順',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'name', media: 'photo' },
  },
})
