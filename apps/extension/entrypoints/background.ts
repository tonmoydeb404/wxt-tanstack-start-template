import { brand } from "../lib/brand"

export default defineBackground(() => {
  console.log(`${brand.appName} v${brand.version} background started`, {
    id: browser.runtime.id,
  })
})
