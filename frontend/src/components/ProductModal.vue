<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  product: { type: Object, default: null },
});
const emit = defineEmits(['close']);

const panelRef = ref(null);

const isOpen = computed(() => Boolean(props.product));

const highlights = computed(() =>
  Array.isArray(props.product?.highlights) ? props.product.highlights : [],
);

const chipClass = computed(() => {
  switch ((props.product?.icon_type || '').toLowerCase()) {
    case 'aps':
      return 'border-amber-200/80 bg-amber-50 text-amber-800';
    case 'paper':
      return 'border-teal-200/70 bg-teal-50 text-teal-800';
    default:
      return 'border-brand-200/70 bg-brand-50 text-brand-700';
  }
});

const metaRows = computed(() => {
  const p = props.product;
  if (!p) return [];
  return [
    { label: '产品代号', value: p.code, mono: true },
    { label: '产品分类', value: p.category, mono: false },
    { label: '适用对象', value: p.target_users, mono: false },
    { label: '产品编号', value: `#${p.id}`, mono: true },
    { label: '更新时间', value: p.created_at ? `${p.created_at} (UTC)` : '—', mono: true },
  ];
});

function onKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) emit('close');
}

let previousOverflow = '';

watch(isOpen, (open) => {
  if (typeof document === 'undefined') return;
  if (open) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => panelRef.value?.focus());
  } else {
    document.body.style.overflow = previousOverflow;
  }
});

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = previousOverflow || '';
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      :aria-label="`${product.name} 详细信息`"
      @click.self="emit('close')"
    >
      <div
        ref="panelRef"
        tabindex="-1"
        class="modal-enter flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-[0_40px_80px_-30px_rgba(15,23,42,0.45)] outline-none sm:max-h-[88vh] sm:rounded-2xl"
      >
        <header class="relative border-b border-slate-100 px-6 pt-6 pb-5">
          <span
            class="inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium"
            :class="chipClass"
          >
            {{ product.category }}
          </span>
          <h2 class="mt-3 pr-10 text-xl font-semibold text-slate-900">
            {{ product.name }}
          </h2>
          <p class="mt-1 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
            {{ product.code }}
          </p>

          <button
            type="button"
            class="absolute top-5 right-5 flex size-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="关闭弹窗"
            @click="emit('close')"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              class="size-4"
              aria-hidden="true"
            >
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </header>

        <div class="thin-scroll flex-1 overflow-y-auto px-6 py-5">
          <section>
            <h3 class="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              功能简介
            </h3>
            <p class="mt-2 text-sm leading-7 text-slate-700">
              {{ product.description }}
            </p>
          </section>

          <section v-if="highlights.length" class="mt-6">
            <h3 class="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              核心特性
            </h3>
            <ul class="mt-2.5 grid gap-2 sm:grid-cols-2">
              <li
                v-for="item in highlights"
                :key="item"
                class="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="mt-0.5 size-3.5 shrink-0 text-brand-600"
                  aria-hidden="true"
                >
                  <path d="m4.5 10.5 3.5 3.5 7.5-8" />
                </svg>
                {{ item }}
              </li>
            </ul>
          </section>

          <section class="mt-6">
            <h3 class="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              产品规格与适用范围
            </h3>
            <dl class="mt-2.5 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
              <div
                v-for="row in metaRows"
                :key="row.label"
                class="flex flex-wrap items-baseline gap-x-4 gap-y-1 bg-white px-4 py-2.5 sm:flex-nowrap"
              >
                <dt class="w-20 shrink-0 text-xs text-slate-500">{{ row.label }}</dt>
                <dd
                  class="text-sm text-slate-800"
                  :class="row.mono ? 'font-mono text-[12.5px] break-all' : 'break-all'"
                >
                  {{ row.value }}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <footer
          class="flex items-center justify-end border-t border-slate-100 bg-slate-50/60 px-6 py-4"
        >
          <button
            type="button"
            class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
            @click="emit('close')"
          >
            关闭
          </button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
