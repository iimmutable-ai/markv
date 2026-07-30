declare module 'markdown-it-footnote' {
  import type { PluginSimple } from 'markdown-it'
  const plugin: PluginSimple
  export default plugin
}

declare module 'markdown-it-task-lists' {
  import type { PluginSimple } from 'markdown-it'
  const plugin: PluginSimple
  export default plugin
}

declare module 'markdown-it-emoji' {
  import type { PluginSimple } from 'markdown-it'
  const plugin: PluginSimple
  export default plugin
}

declare module 'markdown-it-anchor' {
  import type { PluginWithOptions } from 'markdown-it'
  interface AnchorPermalinkOptions {
    permalink?: boolean
  }
  const plugin: WithOptions<AnchorPermalinkOptions>
  export default plugin
}

declare module 'markdown-it-toc-done-right' {
  import type { PluginWithOptions } from 'markdown-it'
  const plugin: WithOptions<any>
  export default plugin
}

type WithOptions<T> = <T>(md: any, options?: T) => void
