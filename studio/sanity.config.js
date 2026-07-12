import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name: 'aarambha',
  title: 'Aarambha CMS',

  // ⚠️ REPLACE with your actual project ID after running: npx sanity login
  projectId: 'g5v9jgiv',
  dataset: 'production',

  plugins: [structureTool()],

  schema: {
    types: schemaTypes,
  },
})
