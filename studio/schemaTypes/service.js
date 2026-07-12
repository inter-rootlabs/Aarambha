import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service Title',
      type: 'string',
      description: 'e.g., "Ortho Care & Physiotherapy"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Short Description',
      type: 'text',
      rows: 3,
      description: 'Brief description shown on the service card.',
      validation: (Rule) => Rule.required().max(250),
    }),
    defineField({
      name: 'iconSvgPath',
      title: 'SVG Icon Path(s)',
      type: 'text',
      rows: 3,
      description: 'The SVG path data for the service icon. Paste the content inside the <svg> tag (e.g., <path d="..."/>). Used to render inline SVG icons on the website.',
    }),
    defineField({
      name: 'link',
      title: 'Detail Page Link',
      type: 'string',
      description: 'Relative URL to the service detail page, e.g., "services-ortho.html"',
    }),
    defineField({
      name: 'linkLabel',
      title: 'Link Label',
      type: 'string',
      description: 'Text for the link, e.g., "Learn More"',
      initialValue: 'Learn More',
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first.',
      initialValue: 10,
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
  },
})
