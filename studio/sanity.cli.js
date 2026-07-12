import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    // ⚠️ REPLACE with your actual project ID after running: npx sanity login
    projectId: 'g5v9jgiv',
    dataset: 'production',
  },
  studioHost: 'aarambha-admin',
})
