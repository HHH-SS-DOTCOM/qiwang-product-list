<script setup>
import { computed } from 'vue';

const props = defineProps({
  product: { type: Object, required: true },
  index: { type: Number, default: 0 },
});

const emit = defineEmits(['open']);

const iconType = computed(() => (props.product.icon_type || '').toLowerCase());

const theme = computed(() => {
  switch (iconType.value) {
    case 'erp':
      return {
        ring: 'ring-brand-100',
        tile: 'bg-gradient-to-br from-brand-600 to-brand-700',
        chip: 'bg-brand-50 text-brand-700 border-brand-200/70',
        accent: 'text-brand-600',
      };
    case 'aps':
      return {
        ring: 'ring-amber-100',
        tile: 'bg-gradient-to-br from-amber-500 to-amber-700',
        chip: 'bg-amber-50 text-amber-800 border-amber-200/80',
        accent: 'text-amber-700',
      };
    case 'paper':
      return {
        ring: 'ring-teal-100',
        tile: 'bg-gradient-to-br from-teal-600 to-emerald-700',
        chip: 'bg-teal-50 text-teal-800 border-teal-200/70',
        accent: 'text-teal-700',
      };
    default:
      return {
        ring: 'ring-slate-100',
        tile: 'bg-gradient-to-br from-slate-500 to-slate-700',
        chip: 'bg-slate-100 text-slate-700 border-slate-200',
        accent: 'text-slate-600',
      };
  }
});

const highlights = computed(() =>
  Array.isArray(props.product.highlights) ? props.product.highlights.slice(0, 4) : [],
);

const delayStyle = computed(() => ({ animationDelay: `${props.index * 80}ms` }));
</script>

<template>
  <article
    class="card-rise group relative flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]"
    :style="delayStyle"
  >
    <div class="flex items-start justify-between gap-3">
      <div
        class="flex size-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ring-8 ring-offset-0"
        :class="[theme.tile, theme.ring]"
      >
        <svg
          v-if="iconType === 'erp'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-6"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 9h18" />
          <path d="M8 13h4" />
          <path d="M8 16.5h7" />
          <circle cx="17.2" cy="6.5" r=".9" fill="currentColor" stroke="none" />
        </svg>

        <svg
          v-else-if="iconType === 'aps'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-6"
          aria-hidden="true"
        >
          <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
          <path d="M7.5 9h5" />
          <path d="M9.5 12h8" />
          <path d="M7.5 15h6.5" />
          <path d="M6 4.5v15" />
        </svg>

        <svg
          v-else-if="iconType === 'paper'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-6"
          aria-hidden="true"
        >
          <path d="M6 7.5a6 3 0 0 0 12 0 6 3 0 0 0-12 0Z" />
          <path d="M6 7.5v9a6 3 0 0 0 12 0v-9" />
          <path d="M9 16.8v-4.4" />
        </svg>

        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-6"
          aria-hidden="true"
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      </div>

      <span
        class="rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide"
        :class="theme.chip"
      >
        {{ product.category }}
      </span>
    </div>

    <h3 class="mt-5 text-lg leading-snug font-semibold text-slate-900">
      {{ product.name }}
    </h3>
    <p class="mt-1 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
      {{ product.code }}
    </p>

    <p class="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
      {{ product.summary }}
    </p>

    <ul v-if="highlights.length" class="mt-4 flex flex-wrap gap-1.5">
      <li
        v-for="item in highlights"
        :key="item"
        class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600"
      >
        {{ item }}
      </li>
    </ul>

    <div class="mt-auto pt-5">
      <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span
          class="min-w-0 truncate text-xs text-slate-400"
          :title="product.target_users"
        >
          {{ product.target_users }}
        </span>
        <button
          type="button"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
          @click="emit('open', product)"
        >
          查看详情
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-3.5"
            aria-hidden="true"
          >
            <path d="M7.5 4.5 13 10l-5.5 5.5" />
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>
