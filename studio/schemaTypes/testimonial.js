import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'testimonial',
  title: 'Testimonial / Patient Story',
  type: 'document',
  fields: [
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 4,
      description: 'The patient or family member testimonial text.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'patientName',
      title: 'Patient / Family Member Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'condition',
      title: 'Condition / Context',
      type: 'string',
      description: 'e.g., "Father\'s Hip Replacement Recovery", "Mother\'s Stroke Recovery"',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      description: 'e.g., "JP Nagar", "Banashankari"',
    }),
    defineField({
      name: 'tag',
      title: 'Tag',
      type: 'string',
      description: 'Category tag for the story card, e.g., "Hip Replacement", "Stroke Recovery"',
      options: {
        list: [
          {title: 'Hip Replacement', value: 'Hip Replacement'},
          {title: 'Knee Replacement', value: 'Knee Replacement'},
          {title: 'Stroke Recovery', value: 'Stroke Recovery'},
          {title: 'Senior Care', value: 'Senior Care'},
          {title: 'Home Care', value: 'Home Care'},
          {title: "Parkinson's", value: "Parkinson's"},
          {title: 'Spinal Injury', value: 'Spinal Injury'},
          {title: 'Neuro Rehab', value: 'Neuro Rehab'},
          {title: 'Ortho Care', value: 'Ortho Care'},
        ],
      },
    }),
    defineField({
      name: 'rating',
      title: 'Star Rating',
      type: 'number',
      description: 'Rating out of 5 (used for homepage testimonial carousel).',
      validation: (Rule) => Rule.min(1).max(5).integer(),
      initialValue: 5,
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured Story',
      type: 'boolean',
      description: 'Mark as featured to show prominently on the Stories page.',
      initialValue: false,
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'image',
      options: {hotspot: true},
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alt Text',
        },
      ],
      description: 'Optional patient/family photo for the testimonial card.',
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
    {
      title: 'Featured First',
      name: 'featuredFirst',
      by: [
        {field: 'isFeatured', direction: 'desc'},
        {field: 'order', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {
      title: 'patientName',
      subtitle: 'condition',
      media: 'photo',
    },
  },
})
