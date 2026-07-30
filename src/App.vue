<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useViewMode } from '@/composables/useViewMode'
import Drawer from '@/components/Drawer/Drawer.vue'
import MiddlePanel from '@/components/MiddlePanel/MiddlePanel.vue'
import RightPanel from '@/components/RightPanel/RightPanel.vue'
import StatusBar from '@/components/StatusBar/StatusBar.vue'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'

const appStore = useAppStore()
useViewMode()

onMounted(() => {
  appStore.initTheme()
})

// Grid columns. When collapsed, the panel itself still occupies a thin rail
// (rather than 0px) so the toolbar inside it is never squeezed off-screen.
const gridTemplateColumns = computed(() => {
  const drawer = appStore.drawerExpanded ? '280px' : '0px'
  const right = appStore.rightPanelExpanded ? '320px' : '0px'
  return `${drawer} 1fr ${right}`
})
</script>

<template>
  <div class="app-container">
    <!-- Persistent floating rail button to expand the drawer.
         Always visible & clickable, independent of grid layout. -->
    <button
      v-if="!appStore.drawerExpanded"
      class="drawer-expand-rail"
      title="Show drawer (⌘B)"
      @click="appStore.toggleDrawer()"
    >
      <PanelLeftOpen :size="16" />
    </button>

    <!-- Three-column layout.
         NOTE: Each panel is pinned to its explicit grid column via
         grid-column-start so that removing a panel with v-if (collapse) does
         NOT cause the remaining panels to auto-place into the wrong tracks.
         CSS Grid otherwise sequentially fills tracks, which would push the
         middle panel into the collapsed drawer's 0px track. -->
    <div class="layout-grid" :style="{ gridTemplateColumns }">
      <!-- Column 1: Drawer (unmounted when collapsed) -->
      <Drawer
        v-if="appStore.drawerExpanded"
        class="layout-panel drawer-panel col-drawer"
      />

      <!-- Column 2: Main content (always present) -->
      <MiddlePanel class="layout-panel middle-panel col-middle" />

      <!-- Column 3: Notes / Preview (unmounted when collapsed) -->
      <RightPanel
        v-if="appStore.rightPanelExpanded"
        class="layout-panel right-panel col-right"
      />
    </div>

    <!-- Status Bar -->
    <StatusBar class="status-bar" />
  </div>
</template>

<style scoped>
.app-container {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: var(--bg-primary);
}

.layout-grid {
  display: grid;
  flex: 1;
  overflow: hidden;
  transition: grid-template-columns 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  min-height: 0;
}

.layout-panel {
  overflow: hidden;
  min-width: 0;
}

/* Pin each panel to its own grid track so collapsing one (v-if removal)
   never shifts the others into the wrong column. */
.col-drawer {
  grid-column: 1;
}

.col-middle {
  grid-column: 2;
}

.col-right {
  grid-column: 3;
}

.drawer-panel {
  border-right: 1px solid var(--border-subtle);
}

.right-panel {
  border-left: 1px solid var(--border-subtle);
}

.middle-panel {
  display: flex;
  flex-direction: column;
  /* Ensure the toolbar can never be pushed off the left edge of the viewport
     even when the drawer column collapses to 0px. */
  min-width: 0;
}

.status-bar {
  flex-shrink: 0;
}

/* Floating rail button — pinned to the top-left corner, always on top.
   This guarantees the drawer can ALWAYS be re-expanded no matter the grid state. */
.drawer-expand-rail {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  color: var(--text-secondary);
  border-radius: 8px;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s;
}

.drawer-expand-rail:hover {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
}
</style>
