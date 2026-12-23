<script setup lang="ts">
import { ArrowRight, Maximize2 } from 'lucide-vue-next'

defineProps<{
  title: string
  category: string
  description: string
  stack: string[]
  status: string
  image?: string
  badge?: string
}>()

defineEmits<{
  (e: 'select'): void
}>()
</script>

<template>
  <article
    role="button"
    tabindex="0"
    @click="$emit('select')"
    @keydown.enter="$emit('select')"
    @keydown.space.prevent="$emit('select')"
    class="group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F7FB] p-3.5 shadow-[0_14px_40px_-24px_rgba(15,23,42,0.18)] transition duration-300 hover:-translate-y-1 hover:border-slate-400 hover:shadow-[0_24px_55px_-26px_rgba(15,23,42,0.24)] focus:outline-none focus:ring-2 focus:ring-slate-400 dark:border-white/10 dark:bg-slate-900/80 dark:hover:border-white/30"
  >
    <div class="space-y-3">
      <div
        class="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200/90 bg-gradient-to-br from-slate-100 via-white to-slate-200/70 dark:border-white/10 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900"
      >
        <div
          class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.12),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.10),transparent_55%)]"
        ></div>

        <img
          v-if="image"
          :src="image"
          :alt="title"
          loading="lazy"
          class="relative z-10 h-full w-full object-contain p-2.5 drop-shadow-[0_10px_22px_rgba(15,23,42,0.14)] transition duration-500 ease-out group-hover:scale-[1.04] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
        />

        <div
          v-else
          class="relative z-10 flex h-full w-full items-center justify-center p-4 text-center"
        >
          <p class="text-base font-bold text-slate-900 dark:text-white">
            {{ title }}
          </p>
        </div>

        <span
          class="absolute bottom-2 left-2 z-20 rounded-md border border-slate-200/80 bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-100"
        >
          {{ status }}
        </span>

        <span
          class="absolute right-2 top-2 z-20 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm backdrop-blur-md transition duration-300 group-hover:opacity-100 dark:bg-white/90 dark:text-slate-950"
        >
          <Maximize2 class="h-3 w-3" />
          Zoom
        </span>
      </div>

      <div class="space-y-1.5 px-0.5">
        <div class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {{ category }}
        </div>

        <h3 class="line-clamp-1 text-base font-bold tracking-tight text-slate-950 dark:text-white sm:text-lg">
          {{ title }}
        </h3>

        <p class="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
          {{ description }}
        </p>
      </div>
    </div>

    <div class="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 px-0.5 dark:border-white/10">
      <span class="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
        {{ stack.slice(0, 2).join(' · ') }}
      </span>

      <span class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-900 transition group-hover:translate-x-0.5 dark:text-white">
        Detail
        <ArrowRight class="h-3.5 w-3.5" />
      </span>
    </div>
  </article>
</template>
