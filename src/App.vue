<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Directive } from 'vue'
import ExperienceCard from './components/ExperienceCard.vue'
import ProjectCard from './components/ProjectCard.vue'
import ActivityShowcase from './components/ActivityShowcase.vue'
import MiniGameSection from './components/MiniGameSection.vue'
import {
  achievements,
  activities,
  experiences,
  navLinks,
  profile,
  projects,
  skills,
  type ProjectItem,
} from './data/portfolio'
import {
  achievementTranslationsId,
  activityTranslationsId,
  experienceTranslationsId,
  projectTranslationsId,
  uiText,
  type Lang,
} from './data/translations'
import { Instagram, Github, Linkedin, ChevronLeft, ChevronRight, ArrowUp, Languages, X } from 'lucide-vue-next'

const vReveal: Directive<HTMLElement> = {
  mounted(el) {
    el.classList.add('reveal')
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-visible')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-visible')
            observer.unobserve(el)
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    observer.observe(el)
  },
}

const showBackToTop = ref(false)
const activeSection = ref(navLinks[0]?.href ?? '#home')

const photoHovered = ref(false)
const photoCardEl = ref<HTMLElement | null>(null)
const photoImgEl = ref<HTMLElement | null>(null)
const photoGlareEl = ref<HTMLElement | null>(null)
const badgeEls = ref<HTMLElement[]>([])

const setBadgeEl = (el: unknown, index: number) => {
  if (el instanceof HTMLElement) {
    badgeEls.value[index] = el
  }
}

const currentTilt = { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, shiftX: 0, shiftY: 0, scale: 1 }
const targetTilt = { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, shiftX: 0, shiftY: 0, scale: 1 }
let tiltRafId: number | null = null

const heroTechBadges = [
  { name: 'Next.js', icon: 'https://cdn.simpleicons.org/nextdotjs/000000', pos: '-left-10 top-6', delay: '0ms', depth: 22 },
  { name: 'Vue.js', icon: 'https://cdn.simpleicons.org/vuedotjs/4FC08D', pos: '-right-10 top-10', delay: '40ms', depth: -18 },
  { name: 'Laravel', icon: 'https://cdn.simpleicons.org/laravel/FF2D20', pos: '-left-12 top-1/3', delay: '80ms', depth: 26 },
  { name: 'Python', icon: 'https://cdn.simpleicons.org/python/3776AB', pos: '-right-12 top-1/2 -translate-y-1/2', delay: '120ms', depth: -24 },
  { name: 'Tailwind', icon: 'https://cdn.simpleicons.org/tailwindcss/06B6D4', pos: '-left-10 bottom-24', delay: '160ms', depth: 18 },
  { name: 'Figma', icon: 'https://cdn.simpleicons.org/figma/F24E1E', pos: '-right-10 bottom-24', delay: '200ms', depth: -20 },
]

const applyTiltStyles = () => {
  const c = currentTilt
  if (photoCardEl.value) {
    photoCardEl.value.style.transform = `perspective(900px) rotateX(${c.rotateX.toFixed(2)}deg) rotateY(${c.rotateY.toFixed(2)}deg) scale3d(${c.scale.toFixed(3)}, ${c.scale.toFixed(3)}, ${c.scale.toFixed(3)})`
  }
  if (photoImgEl.value) {
    const imgScale = 1 + (c.scale - 1) * 1.65
    photoImgEl.value.style.transform = `translate3d(${c.shiftX.toFixed(2)}px, ${c.shiftY.toFixed(2)}px, 0) scale(${imgScale.toFixed(3)})`
  }
  if (photoGlareEl.value) {
    photoGlareEl.value.style.background = `radial-gradient(circle at ${c.glareX.toFixed(1)}% ${c.glareY.toFixed(1)}%, rgba(255,255,255,0.28), rgba(56,189,248,0.10) 35%, transparent 65%)`
  }
  for (let i = 0; i < heroTechBadges.length; i++) {
    const el = badgeEls.value[i]
    const badge = heroTechBadges[i]
    if (!el || !badge) continue
    const dx = ((c.glareX - 50) / 50) * badge.depth
    const dy = ((c.glareY - 50) / 50) * badge.depth
    el.style.transform = photoHovered.value
      ? `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
      : 'translate3d(0px, 10px, 0) scale(0.8)'
  }
}

const stepTiltAnimation = () => {
  const ease = photoHovered.value ? 0.16 : 0.12
  const c = currentTilt

  c.rotateX += (targetTilt.rotateX - c.rotateX) * ease
  c.rotateY += (targetTilt.rotateY - c.rotateY) * ease
  c.glareX += (targetTilt.glareX - c.glareX) * ease
  c.glareY += (targetTilt.glareY - c.glareY) * ease
  c.shiftX += (targetTilt.shiftX - c.shiftX) * ease
  c.shiftY += (targetTilt.shiftY - c.shiftY) * ease
  c.scale += (targetTilt.scale - c.scale) * ease

  applyTiltStyles()

  const stillMoving =
    photoHovered.value ||
    Math.abs(targetTilt.rotateX - c.rotateX) > 0.02 ||
    Math.abs(targetTilt.rotateY - c.rotateY) > 0.02 ||
    Math.abs(targetTilt.shiftX - c.shiftX) > 0.02 ||
    Math.abs(targetTilt.shiftY - c.shiftY) > 0.02 ||
    Math.abs(targetTilt.scale - c.scale) > 0.001

  if (stillMoving) {
    tiltRafId = requestAnimationFrame(stepTiltAnimation)
  } else {
    Object.assign(c, targetTilt)
    applyTiltStyles()
    tiltRafId = null
  }
}

const ensureTiltLoop = () => {
  if (tiltRafId === null) {
    tiltRafId = requestAnimationFrame(stepTiltAnimation)
  }
}

const handlePhotoMove = (event: MouseEvent) => {
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))

  photoHovered.value = true
  targetTilt.rotateX = (0.5 - y) * 18
  targetTilt.rotateY = (x - 0.5) * 18
  targetTilt.glareX = x * 100
  targetTilt.glareY = y * 100
  targetTilt.shiftX = (0.5 - x) * 10
  targetTilt.shiftY = (0.5 - y) * 10
  targetTilt.scale = 1.03
  ensureTiltLoop()
}

const handlePhotoLeave = () => {
  photoHovered.value = false
  targetTilt.rotateX = 0
  targetTilt.rotateY = 0
  targetTilt.glareX = 50
  targetTilt.glareY = 50
  targetTilt.shiftX = 0
  targetTilt.shiftY = 0
  targetTilt.scale = 1
  ensureTiltLoop()
}

onBeforeUnmount(() => {
  if (tiltRafId !== null) {
    cancelAnimationFrame(tiltRafId)
  }
  window.removeEventListener('scroll', handleScroll)
})

const handleScroll = () => {
  showBackToTop.value = window.scrollY > 360

  const header = document.querySelector('header') as HTMLElement | null
  const offset = (header?.offsetHeight ?? 88) + 90
  const scrollPos = window.scrollY + offset

  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
    activeSection.value = navLinks[navLinks.length - 1]?.href ?? activeSection.value
    return
  }

  for (let i = navLinks.length - 1; i >= 0; i--) {
    const href = navLinks[i]?.href
    if (!href) continue
    const el = document.querySelector(href) as HTMLElement | null
    if (el && el.offsetTop <= scrollPos) {
      activeSection.value = href
      return
    }
  }

  activeSection.value = navLinks[0]?.href ?? '#home'
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

const getInitialLang = (): Lang => {
  const saved = localStorage.getItem('lang')
  return saved === 'id' || saved === 'en' ? saved : 'en'
}

const lang = ref<Lang>(getInitialLang())

const toggleLang = () => {
  lang.value = lang.value === 'en' ? 'id' : 'en'
  localStorage.setItem('lang', lang.value)
}

const t = computed(() => uiText[lang.value])

const localizedNavLinks = computed(() =>
  navLinks.map((item) => ({
    ...item,
    label: t.value.nav[item.href] || item.label,
  }))
)

const localizedExperiences = computed(() => {
  if (lang.value === 'en') return experiences
  return experiences.map((item, idx) => ({
    ...item,
    ...(experienceTranslationsId[idx] ?? {}),
  }))
})

const localizedActivities = computed(() => {
  if (lang.value === 'en') return activities
  return activities.map((item, idx) => ({
    ...item,
    ...(activityTranslationsId[idx] ?? {}),
  }))
})

const localizedProjects = computed(() => {
  if (lang.value === 'en') return projects
  return projects.map((item, idx) => ({
    ...item,
    ...(projectTranslationsId[idx] ?? {}),
  }))
})

const localizedAchievements = computed(() => {
  if (lang.value === 'en') return achievements
  return achievements.map((item, idx) => ({
    ...item,
    ...(achievementTranslationsId[idx] ?? {}),
  }))
})

const isMenuOpen = ref(false)

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme')

  if (savedTheme) {
    return savedTheme === 'dark'
  }

  return true
}

const isDark = ref(getInitialTheme())

const closeMenu = () => {
  isMenuOpen.value = false
}

const scrollToSection = (
  href: string,
  options: {
    updateHash?: boolean
    behavior?: ScrollBehavior
  } = {}
) => {
  const { updateHash = true, behavior = 'smooth' } = options
  const target = document.querySelector(href) as HTMLElement | null
  const header = document.querySelector('header') as HTMLElement | null

  if (!target) return

  const headerHeight = header?.offsetHeight ?? 88
  const visualSpacing = window.innerWidth >= 1024 ? 10 : 8
  const top =
    target.getBoundingClientRect().top +
    window.scrollY -
    (headerHeight + visualSpacing)

  if (updateHash) {
    window.history.replaceState(null, '', href)
  }

  window.scrollTo({
    top: Math.max(0, top),
    behavior,
  })
}

const handleNavClick = (href: string) => {
  closeMenu()
  scrollToSection(href)
}

watch(
  isDark,
  (value) => {
    document.documentElement.classList.toggle('dark', value)
    localStorage.setItem('theme', value ? 'dark' : 'light')
  },
  { immediate: true }
)

const toggleTheme = () => {
  isDark.value = !isDark.value
}

onMounted(async () => {
  await nextTick()

  if (window.location.hash) {
    scrollToSection(window.location.hash, {
      updateHash: false,
      behavior: 'auto',
    })
  }
})

const experienceItemsPerPage = 3
const currentExperiencePage = ref(0)

const totalExperiencePages = computed(() => {
  return Math.ceil(localizedExperiences.value.length / experienceItemsPerPage)
})

const paginatedExperiences = computed(() => {
  const start = currentExperiencePage.value * experienceItemsPerPage
  const end = start + experienceItemsPerPage
  return localizedExperiences.value.slice(start, end)
})

const goToExperiencePage = (page: number) => {
  currentExperiencePage.value = page
}

const nextExperiencePage = () => {
  if (currentExperiencePage.value < totalExperiencePages.value - 1) {
    currentExperiencePage.value++
  } else {
    currentExperiencePage.value = 0
  }
}

const previousExperiencePage = () => {
  if (currentExperiencePage.value > 0) {
    currentExperiencePage.value--
  } else {
    currentExperiencePage.value = totalExperiencePages.value - 1
  }
}

const projectCategories = ['All', 'UI/UX', 'Web Dev', 'Data'] as const
type ProjectCategory = (typeof projectCategories)[number]

const selectedProjectCategory = ref<ProjectCategory>('All')
const activeProject = ref<ProjectItem | null>(null)
const projectsPerSlide = 3
const currentProjectSlide = ref(0)

const getProjectGroup = (status: string): Exclude<ProjectCategory, 'All'> => {
  if (status === 'UI/UX') return 'UI/UX'
  if (status === 'Forecasting') return 'Data'
  return 'Web Dev'
}

const filteredProjects = computed(() => {
  if (selectedProjectCategory.value === 'All') {
    return localizedProjects.value
  }
  return localizedProjects.value.filter(
    (item) => getProjectGroup(item.status) === selectedProjectCategory.value
  )
})

const totalProjectSlides = computed(() => {
  return Math.max(1, Math.ceil(filteredProjects.value.length / projectsPerSlide))
})

const visibleProjects = computed(() => {
  const start = currentProjectSlide.value * projectsPerSlide
  return filteredProjects.value.slice(start, start + projectsPerSlide)
})

watch(selectedProjectCategory, () => {
  currentProjectSlide.value = 0
})

const prevProjectSlide = () => {
  if (currentProjectSlide.value > 0) {
    currentProjectSlide.value--
  } else {
    currentProjectSlide.value = totalProjectSlides.value - 1
  }
}

const nextProjectSlide = () => {
  if (currentProjectSlide.value < totalProjectSlides.value - 1) {
    currentProjectSlide.value++
  } else {
    currentProjectSlide.value = 0
  }
}

const openProjectModal = (item: ProjectItem) => {
  activeProject.value = item
}

const closeProjectModal = () => {
  activeProject.value = null
}

const skillGroups = computed(() => {
  const groups = [
    {
      title: 'Languages & Web',
      types: ['Programming Language', 'Web Technology', 'Framework / Library'],
    },
    {
      title: 'Database & Data',
      types: ['Database', 'Database Tool', 'Data & Analytics'],
    },
    {
      title: 'Design & Tools',
      types: ['Design Tool', 'IDE / Editor', 'Version Control', 'Office Tool'],
    },
  ]

  return groups.map((group) => ({
    title: group.title,
    items: skills.filter((item) => group.types.includes(item.type)),
  }))
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip bg-[#F1F5F9] text-slate-800 transition-colors duration-200 dark:bg-[#020617] dark:text-white">
    <div class="pointer-events-none absolute inset-0 -z-10">
      <div
        class="absolute inset-x-0 top-0 h-[680px] bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.16),transparent_50%),radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.12),transparent_40%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_45%,transparent_100%)] dark:bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.14),transparent_32%),radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.14),transparent_24%),linear-gradient(180deg,#020617_0%,#081225_45%,transparent_100%)]"
      ></div>
      <div
        class="absolute inset-0 bg-[radial-gradient(#64748b_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.16] dark:bg-[radial-gradient(#94a3b8_1px,transparent_1px)] dark:opacity-[0.11]"
      ></div>
      <div
        class="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(100,116,139,0.03)_0px,rgba(100,116,139,0.03)_1px,transparent_1px,transparent_8px)] dark:bg-[repeating-linear-gradient(45deg,rgba(148,163,184,0.03)_0px,rgba(148,163,184,0.03)_1px,transparent_1px,transparent_8px)]"
      ></div>
    </div>

    <header class="fixed inset-x-0 top-0 z-50 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90">
      <nav class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          class="text-lg font-black tracking-wide text-slate-950 dark:text-white"
          @click.prevent="scrollToSection('#home')"
        >
          {{ profile.initials }}<span class="text-sky-600 dark:text-sky-400">.</span>
        </a>

        <div class="flex items-center gap-2 md:hidden">
          <button
            type="button"
            @click="toggleLang"
            class="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 text-xs font-bold tracking-wide text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800"
            :aria-label="lang === 'en' ? 'Ganti ke Bahasa Indonesia' : 'Switch to English'"
          >
            <Languages class="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>{{ lang === 'en' ? 'EN' : 'ID' }}</span>
          </button>

          <button
            class="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/70 text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800"
            type="button"
            @click="isMenuOpen = !isMenuOpen"
            aria-label="Toggle menu"
          >
            <span class="text-xl">☰</span>
          </button>
        </div>

        <div class="hidden items-center gap-2 md:flex">
          <a
            v-for="item in localizedNavLinks"
            :key="item.href"
            :href="item.href"
            class="rounded-full px-4 py-2 text-sm transition"
            :class="
              activeSection === item.href
                ? 'bg-slate-900/10 font-semibold text-slate-950 dark:bg-white/15 dark:text-white'
                : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
            "
            @click.prevent="handleNavClick(item.href)"
          >
            {{ item.label }}
          </a>

          <button
            type="button"
            @click="toggleLang"
            class="ml-2 inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-bold tracking-wide text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            :aria-label="lang === 'en' ? 'Ganti ke Bahasa Indonesia' : 'Switch to English'"
          >
            <Languages class="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>{{ lang === 'en' ? 'EN' : 'ID' }}</span>
          </button>

          <button
            type="button"
            @click="toggleTheme"
            class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            :aria-label="isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
          >
            <span v-if="isDark">☀️</span>
            <span v-else>🌙</span>
          </button>
        </div>
      </nav>

      <div
        v-if="isMenuOpen"
        class="border-t border-slate-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 md:hidden"
      >
        <div class="mx-auto flex max-w-7xl flex-col px-6 py-4">
          <a
            v-for="item in localizedNavLinks"
            :key="item.label"
            :href="item.href"
            class="rounded-2xl px-4 py-3 text-sm transition"
            :class="
              activeSection === item.href
                ? 'bg-slate-900/10 font-semibold text-slate-950 dark:bg-white/15 dark:text-white'
                : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
            "
            @click.prevent="handleNavClick(item.href)"
          >
            {{ item.label }}
          </a>

          <a
            :href="profile.cvLink"
            download="CV-Bintang-Wahyu.pdf"
            class="mt-2 rounded-full bg-sky-600 px-6 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-700"
          >
            {{ t.downloadCv }}
          </a>

          <button
            type="button"
            @click="toggleLang"
            class="mt-2 inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <Languages class="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>{{ lang === 'en' ? 'Bahasa: English (EN)' : 'Bahasa: Indonesia (ID)' }}</span>
          </button>

          <button
            type="button"
            @click="toggleTheme"
            class="mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <span v-if="isDark">☀️ {{ t.themeLight }}</span>
            <span v-else>🌙 {{ t.themeDark }}</span>
          </button>
        </div>
      </div>
    </header>

    <main class="pt-[84px] sm:pt-[88px]">
      <section
        id="home"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pt-20"
      >
        <div class="grid gap-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
          <div class="space-y-8">
            <div class="space-y-4">
              <h1 class="max-w-3xl text-4xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-4xl">
                {{ t.heroGreeting }} {{ profile.name }}
              </h1>

              <p class="text-sm font-semibold tracking-wide text-sky-600 dark:text-sky-400 sm:text-base">
                {{ t.role }}
              </p>

              <p class="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-400">
                {{ t.summary }}
              </p>
            </div>

            <div class="flex flex-wrap gap-4">
              <a
                :href="profile.cvLink"
                download="CV-Bintang-Wahyu.pdf"
                class="rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-700"
              >
                {{ t.downloadCv }}
              </a>

              <a
                href="#projects"
                class="rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                @click.prevent="scrollToSection('#projects')"
              >
                {{ t.viewProjects }}
              </a>

              <a
                href="#contact"
                class="rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 dark:border-white/10 dark:bg-slate-900/80 dark:text-white dark:hover:border-sky-400 dark:hover:text-sky-300"
                @click.prevent="scrollToSection('#contact')"
              >
                {{ t.contactMe }}
              </a>
            </div>
          </div>

          <div class="order-first flex items-center justify-center lg:order-last">
            <div
              class="relative w-full max-w-[270px] sm:max-w-[330px] lg:max-w-[380px]"
              @mousemove="handlePhotoMove"
              @mouseleave="handlePhotoLeave"
            >
              <div
                class="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-sky-400/35 via-indigo-500/25 to-emerald-400/30 blur-2xl transition duration-500"
                :class="photoHovered ? 'scale-110 opacity-100' : 'scale-95 opacity-55'"
              ></div>

              <div
                ref="photoCardEl"
                :class="{ 'hero-photo': !photoHovered }"
                class="relative rounded-[2.2rem] p-[2px] will-change-transform lg:rounded-[2.7rem]"
              >
                <div
                  class="pointer-events-none absolute inset-0 rounded-[2.2rem] transition-opacity duration-300 lg:rounded-[2.7rem]"
                  :class="photoHovered ? 'opacity-100' : 'opacity-40'"
                  style="background: conic-gradient(from 0deg, rgba(56,189,248,0.65), rgba(99,102,241,0.45), rgba(16,185,129,0.65), rgba(56,189,248,0.65));"
                ></div>

                <div
                  class="relative overflow-hidden rounded-[2.1rem] bg-[#F4F7FB] p-4 shadow-[0_30px_80px_-25px_rgba(15,23,42,0.28)] dark:bg-slate-900 sm:p-5 lg:rounded-[2.6rem] lg:p-6"
                >
                  <div class="relative overflow-hidden rounded-[1.85rem] lg:rounded-[2.1rem]">
                    <img
                      ref="photoImgEl"
                      src="/activities/Profil2.jpeg"
                      alt="Foto profil"
                      class="h-[320px] w-full object-cover will-change-transform sm:h-[380px] lg:h-[440px]"
                    />

                    <div
                      ref="photoGlareEl"
                      :class="photoHovered ? 'opacity-100' : 'opacity-0'"
                      class="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
                    ></div>

                    <div
                      class="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/85 px-3 py-1 text-[11px] font-semibold text-white shadow-md transition duration-300"
                      :class="photoHovered ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-85'"
                    >
                      <span class="relative flex h-2 w-2">
                        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                        <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
                      </span>
                      {{ t.openToWork }}
                    </div>

                    <div
                      class="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 pt-10 transition duration-300"
                      :class="photoHovered ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'"
                    >
                      <p class="text-xs font-bold tracking-wide text-sky-300">
                        Fullstack &amp; UI/UX
                      </p>
                      <p class="text-xs text-slate-200">
                        {{ profile.location }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-for="(badge, index) in heroTechBadges"
                :key="badge.name"
                :ref="(el) => setBadgeEl(el, index)"
                :class="[
                  badge.pos,
                  photoHovered ? 'opacity-100' : 'opacity-0',
                ]"
                :style="{ transitionDelay: photoHovered ? badge.delay : '0ms' }"
                class="pointer-events-none absolute z-30 hidden items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-lg will-change-transform transition-opacity duration-200 ease-out dark:border-white/20 dark:bg-slate-900 dark:text-white md:inline-flex"
              >
                <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white p-1 shadow-2xs">
                  <img :src="badge.icon" :alt="badge.name" class="h-4.5 w-4.5 object-contain" />
                </span>
                {{ badge.name }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="experience"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
      >
        <div class="flex items-end gap-6">
          <div class="space-y-3">
            <h2 class="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              {{ t.sections.experience }}
            </h2>
          </div>
          <div class="hidden h-px flex-1 bg-gradient-to-r from-slate-300 to-transparent dark:from-white/10 lg:block"></div>
        </div>

        <Transition name="slide-fade" mode="out-in">
          <div :key="currentExperiencePage" class="mt-10 grid gap-6 lg:grid-cols-3">
            <ExperienceCard
              v-for="item in paginatedExperiences"
              :key="`${item.role}-${item.organization}`"
              :period="item.period"
              :role="item.role"
              :organization="item.organization"
              :type="item.type"
              :description="item.description"
              :highlights="item.highlights"
            />
          </div>
        </Transition>

        <div
          v-if="totalExperiencePages > 1"
          class="mt-8 flex items-center justify-center gap-3"
        >
          <button
            type="button"
            aria-label="Previous experience slide"
            @click="previousExperiencePage"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <ChevronLeft class="h-5 w-5" />
          </button>

          <div class="flex items-center gap-2">
            <button
              v-for="page in totalExperiencePages"
              :key="page"
              type="button"
              :aria-label="`Go to experience slide ${page}`"
              @click="goToExperiencePage(page - 1)"
              class="h-2.5 rounded-full transition-all duration-300"
              :class="
                currentExperiencePage === page - 1
                  ? 'w-8 bg-slate-950 dark:bg-white'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
              "
            />
          </div>

          <button
            type="button"
            aria-label="Next experience slide"
            @click="nextExperiencePage"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <ChevronRight class="h-5 w-5" />
          </button>
        </div>
      </section>

      <section
        id="activities"
        v-reveal
        class="scroll-mt-24 pb-16 pt-8 sm:pb-20 sm:pt-10"
      >
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ActivityShowcase
            :items="localizedActivities"
            :heading="t.sections.activities"
            :view-all-text="t.activities.viewAll"
            :all-title-text="t.activities.allTitle"
            :hint-text="t.activities.clickHint"
            :close-text="t.activities.close"
          />
        </div>
      </section>

      <section
        id="projects"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
      >
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div class="flex flex-1 items-end gap-6">
            <div class="space-y-3">
              <h2 class="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                {{ t.sections.projects }}
              </h2>
            </div>
            <div class="hidden h-px flex-1 bg-gradient-to-r from-slate-300 to-transparent dark:from-white/10 lg:block"></div>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            class="flex flex-wrap gap-2"
          >
            <button
              v-for="cat in projectCategories"
              :key="cat"
              type="button"
              role="tab"
              :aria-selected="selectedProjectCategory === cat"
              @click="selectedProjectCategory = cat"
              class="rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm"
              :class="
                selectedProjectCategory === cat
                  ? 'bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              "
            >
              {{ cat === 'All' ? t.projects.filterAll : cat }}
            </button>
          </div>
        </div>

        <Transition name="slide-fade" mode="out-in">
          <div
            :key="`${selectedProjectCategory}-${currentProjectSlide}`"
            class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            <ProjectCard
              v-for="item in visibleProjects"
              :key="item.title"
              :title="item.title"
              :category="item.category"
              :description="item.description"
              :stack="item.stack"
              :status="item.status"
              :image="item.image"
              :badge="item.badge"
              @select="openProjectModal(item)"
            />
          </div>
        </Transition>

        <div
          v-if="totalProjectSlides > 1"
          class="mt-8 flex items-center justify-center gap-3"
        >
          <button
            type="button"
            aria-label="Previous projects slide"
            @click="prevProjectSlide"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <ChevronLeft class="h-5 w-5" />
          </button>

          <div class="flex items-center gap-2">
            <button
              v-for="slideIdx in totalProjectSlides"
              :key="slideIdx"
              type="button"
              :aria-label="`Go to project slide ${slideIdx}`"
              @click="currentProjectSlide = slideIdx - 1"
              class="h-2.5 rounded-full transition-all duration-300"
              :class="
                currentProjectSlide === slideIdx - 1
                  ? 'w-8 bg-slate-950 dark:bg-white'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
              "
            />
          </div>

          <button
            type="button"
            aria-label="Next projects slide"
            @click="nextProjectSlide"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
          >
            <ChevronRight class="h-5 w-5" />
          </button>
        </div>
      </section>

      <Teleport to="body">
        <Transition name="modal-pop">
          <div
            v-if="activeProject"
            class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            @click.self="closeProjectModal"
            @keydown.escape.window="closeProjectModal"
          >
            <div
              role="dialog"
              aria-modal="true"
              :aria-label="activeProject.title"
              class="modal-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:p-7"
            >
            <div class="mb-4 flex items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  {{ activeProject.status }}
                </span>
                <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 sm:text-sm">
                  {{ activeProject.category }}
                </span>
              </div>

              <button
                type="button"
                aria-label="Close project detail"
                @click="closeProjectModal"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 shadow-xs transition hover:bg-slate-200 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:h-10 sm:w-10"
              >
                <X class="h-5 w-5" />
              </button>
            </div>

            <div
              v-if="activeProject.image"
              class="relative overflow-hidden rounded-[1.25rem] border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-slate-200/70 dark:border-white/10 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900"
            >
              <div
                class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.12),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.10),transparent_55%)]"
              ></div>
              <img
                :src="activeProject.image"
                :alt="activeProject.title"
                class="relative z-10 max-h-[60vh] w-full object-contain p-3 drop-shadow-[0_14px_28px_rgba(15,23,42,0.16)] sm:p-5 dark:drop-shadow-[0_16px_32px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div class="mt-5 space-y-3 sm:mt-6 sm:space-y-4">
              <h3 class="text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                {{ activeProject.title }}
              </h3>

              <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base sm:leading-7">
                {{ activeProject.description }}
              </p>

              <div class="flex flex-wrap gap-2 pt-2">
                <span
                  v-for="tech in activeProject.stack"
                  :key="tech"
                  class="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 sm:text-sm"
                >
                  {{ tech }}
                </span>
              </div>
            </div>
          </div>
          </div>
        </Transition>
      </Teleport>

      <section
        id="achievements"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
      >
        <div class="flex items-end gap-6">
          <div class="space-y-3">
            <h2 class="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              {{ t.sections.achievements }}
            </h2>
          </div>
          <div class="hidden h-px flex-1 bg-gradient-to-r from-slate-300 to-transparent dark:from-white/10 lg:block"></div>
        </div>

        <div class="mt-10 grid gap-6 lg:grid-cols-3">
          <article
            v-for="item in localizedAchievements"
            :key="item.title"
            class="rounded-[2rem] border border-slate-200 bg-[#F4F7FB] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/80"
          >
            <div class="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              {{ item.year }}
            </div>

            <h3 class="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
              {{ item.title }}
            </h3>
            <p class="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {{ item.description }}
            </p>
          </article>
        </div>
      </section>

      <section
        id="skills"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
      >
        <div class="rounded-[2.2rem] border border-slate-200 bg-[#F4F7FB] px-5 py-8 shadow-[0_20px_60px_-25px_rgba(15,23,42,0.16)] backdrop-blur dark:border-white/10 dark:bg-slate-900/75 sm:px-8 sm:py-10">
          <div class="text-center">
            <h2 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {{ t.sections.skills }}
            </h2>
          </div>

          <div class="mt-8 grid gap-5 lg:grid-cols-3">
            <div
              v-for="group in skillGroups"
              :key="group.title"
              class="rounded-2xl border border-slate-200/90 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-slate-950/50"
            >
              <h3 class="text-sm font-bold tracking-wide text-slate-900 dark:text-white">
                {{ t.skillGroups[group.title] || group.title }}
              </h3>

              <div class="mt-4 flex flex-wrap gap-2">
                <span
                  v-for="item in group.items"
                  :key="item.name"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/90 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/25 sm:text-sm"
                >
                  <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-2xs">
                    <img :src="item.icon" :alt="item.name" class="h-3.5 w-3.5 object-contain" />
                  </span>
                  {{ item.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MiniGameSection v-reveal :lang="lang" />

      <section
        id="contact"
        v-reveal
        class="scroll-mt-24 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 lg:px-8"
      >
        <div class="overflow-hidden rounded-[2.8rem] border border-slate-200 bg-[#F4F7FB] px-6 py-10 text-slate-900 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.2)] backdrop-blur dark:border-white/10 dark:bg-slate-950/80 dark:text-white sm:px-10 lg:px-12">
          <div class="grid gap-10 lg:grid-cols-[1fr_0.92fr] lg:items-start">
            <div class="space-y-6 self-start">
              <div class="space-y-3">
                <h2 class="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {{ t.sections.contact }}
                </h2>
                <p class="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
                  {{ t.contact.subtitle }}
                </p>
              </div>

              <div class="flex flex-wrap gap-4">
                <a
                  :href="profile.instagram"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900/60 dark:text-white dark:hover:bg-white/10"
                >
                  <Instagram class="h-4 w-4" />
                  Instagram
                </a>

                <a
                  :href="profile.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900/60 dark:text-white dark:hover:bg-white/10"
                >
                  <Github class="h-4 w-4" />
                  GitHub
                </a>

                <a
                  :href="profile.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-100 dark:border-white/20 dark:bg-slate-900/60 dark:text-white dark:hover:bg-white/10"
                >
                  <Linkedin class="h-4 w-4" />
                  LinkedIn
                </a>
              </div>
            </div>

            <div class="rounded-[2rem] border border-slate-200 bg-slate-50/90 p-6 dark:border-white/10 dark:bg-white/5">
              <div class="space-y-5">
                <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <p class="text-sm text-slate-500 dark:text-slate-400">{{ t.contact.email }}</p>
                  <p class="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                    {{ profile.email }}
                  </p>
                </div>

                <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <p class="text-sm text-slate-500 dark:text-slate-400">{{ t.contact.domicile }}</p>
                  <p class="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                    {{ profile.location }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <Transition name="modal-pop">
      <button
        v-if="showBackToTop"
        type="button"
        aria-label="Back to top"
        @click="scrollToTop"
        class="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-900 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-slate-950 hover:text-white dark:border-white/15 dark:bg-slate-900/90 dark:text-white dark:hover:bg-white dark:hover:text-slate-950"
      >
        <ArrowUp class="h-5 w-5" />
      </button>
    </Transition>
  </div>
</template>

<style scoped>
.hero-photo {
  animation: float-soft 5s ease-in-out infinite;
}

@keyframes float-soft {
  0%,
  100% {
    transform: translateY(0px);
  }

  50% {
    transform: translateY(-8px);
  }
}
</style>