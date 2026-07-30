<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useViewMode } from '@/composables/useViewMode'
import Drawer from '@/components/Drawer/Drawer.vue'
import MiddlePanel from '@/components/MiddlePanel/MiddlePanel.vue'
import RightPanel from '@/components/RightPanel/RightPanel.vue'
import StatusBar from '@/components/StatusBar/StatusBar.vue'

const appStore = useAppStore()
useViewMode()

onMounted(() => {
  appStore.initTheme()
})

const gridTemplateColumns = computed(() => {
  const drawer = appStore.drawerExpanded ? '280px' : '0px'
  const right = appStore.rightPanelExpanded ? '320px' : '0px'
  return `${drawer} 1fr ${right}`
})
</script>

<template>
  <div class="app-container">
    <!-- Three-column layout -->
    <div class="layout-grid" :style="{ gridTemplateColumns }">
      <!-- Left: Drawer -->
      <Drawer v-if="appStore.drawerExpanded" class="layout-panel drawer-panel" />

      <!-- Middle: Main content -->
      <MiddlePanel class="layout-panel middle-panel" />

      <!-- Right: Notes / Preview -->
      <RightPanel v-if="appStore.rightPanelExpanded" class="layout-panel right-panel" />
    </div>

    <!-- Status Bar -->
    <StatusBar class="status-bar" />
  </div>
</template>

<style scoped>
.app-container {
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

.drawer-panel {
  border-right: 1px solid var(--border-subtle);
}

.right-panel {
  border-left: 1px solid var(--border-subtle);
}

.middle-panel {
  display: flex;
  flex-direction: column;
}

.status-bar {
  flex-shrink: 0;
}
</style>
