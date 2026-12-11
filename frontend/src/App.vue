<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { fetchProducts, API_ENDPOINT } from './api/product';
import ProductCard from './components/ProductCard.vue';
import ProductModal from './components/ProductModal.vue';

const status = ref('loading');
const products = ref([]);
const total = ref(0);
const errorMessage = ref('');
const activeProduct = ref(null);
const endpoint = ref(API_ENDPOINT);
const loadedAt = ref('');

let controller = null;

async function load() {
  if (controller) controller.abort();
  controller = new AbortController();

  status.value = 'loading';
  errorMessage.value = '';

  try {
    const { data, total: count, endpoint: url } = await fetchProducts({
      signal: controller.signal,
    });
    products.value = data;
    total.value = count;
    endpoint.value = url;
    loadedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    status.value = 'success';
  } catch (err) {
    if (err.name === 'ApiError' && /取消/.test(err.message)) return;
    errorMessage.value = err.message || '加载失败';
    status.value = 'error';
  }
}

function openDetail(product) {
  activeProduct.value = product;
}

function closeDetail() {
  activeProduct.value = null;
}

const statusText = computed(() => {
  if (status.value === 'loading') return '正在加载产品目录…';
  if (status.value === 'error') return '服务连接异常';
  return `共 ${total.value} 款核心产品`;
});

onMounted(load);
onBeforeUnmount(() => {
  if (controller) controller.abort();
});
</script>

<template>
  <div class="min-h-full bg-[#f5f7fb]">
    <div class="pointer-events-none fixed inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-brand-50 to-transparent" />

    <div class="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header>
        <div class="flex items-center gap-2.5">
          <span class="flex size-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-4.5"
              aria-hidden="true"
            >
              <path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4v-9Z" />
              <path d="M4 7.5 12 11.5l8-4M12 11.5v9" />
            </svg>
          </span>
          <span class="text-sm font-medium tracking-wide text-slate-500">企望信息 · 产品目录</span>
        </div>

        <h1 class="mt-5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          企望核心产品矩阵
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          面向包装印刷行业的智能制造解决方案组合，覆盖企业经营管理、车间生产排程与原纸供应链协同。
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <div class="inline-flex items-center gap-2">
            <span class="relative flex size-2">
              <span
                class="relative inline-flex size-2 rounded-full"
                :class="{
                  'bg-emerald-500': status === 'success',
                  'bg-amber-500': status === 'loading',
                  'bg-rose-500': status === 'error',
                }"
              />
            </span>
            <span class="font-medium text-slate-700">{{ statusText }}</span>
          </div>

          <span class="text-slate-300" aria-hidden="true">|</span>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 disabled:opacity-50"
            :disabled="status === 'loading'"
            @click="load"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-3.5"
              :class="{ 'animate-spin': status === 'loading' }"
              aria-hidden="true"
            >
              <path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6" />
              <path d="M16.8 3.5v3.4h-3.4" />
            </svg>
            刷新
          </button>
        </div>
      </header>

      <main class="mt-10">
        <div v-if="status === 'loading'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="n in 3"
            :key="`skeleton-${n}`"
            class="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div class="flex items-start justify-between">
              <div class="skeleton-bar size-12 rounded-xl" />
              <div class="skeleton-bar h-6 w-20 rounded-full" />
            </div>
            <div class="skeleton-bar mt-6 h-5 w-3/4 rounded" />
            <div class="skeleton-bar mt-2 h-3 w-24 rounded" />
            <div class="skeleton-bar mt-4 h-3 w-full rounded" />
            <div class="skeleton-bar mt-2 h-3 w-11/12 rounded" />
            <div class="skeleton-bar mt-2 h-3 w-2/3 rounded" />
            <div class="mt-5 flex gap-1.5">
              <div class="skeleton-bar h-6 w-16 rounded-md" />
              <div class="skeleton-bar h-6 w-20 rounded-md" />
              <div class="skeleton-bar h-6 w-14 rounded-md" />
            </div>
            <div class="mt-7 flex items-center justify-between">
              <div class="skeleton-bar h-3 w-32 rounded" />
              <div class="skeleton-bar h-8 w-24 rounded-lg" />
            </div>
          </div>
          <p class="col-span-full text-center text-xs text-slate-400">
            正在加载产品数据，请稍候…
          </p>
        </div>

        <div
          v-else-if="status === 'error'"
          class="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-rose-100 bg-white px-6 py-10 text-center shadow-sm"
        >
          <span class="flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-6"
              aria-hidden="true"
            >
              <path d="M12 8.5v5" />
              <circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none" />
              <path d="M10.3 4.3 2.9 17.1A1.8 1.8 0 0 0 4.5 19.8h15a1.8 1.8 0 0 0 1.6-2.7L13.7 4.3a1.8 1.8 0 0 0-3.4 0Z" />
            </svg>
          </span>
          <h2 class="mt-4 text-base font-semibold text-slate-900">产品数据加载失败</h2>
          <p class="mt-2 text-sm leading-6 text-slate-600">{{ errorMessage }}</p>
          <p class="mt-3 max-w-md text-xs leading-5 text-slate-400">
            请确认接口 <code class="rounded bg-slate-100 px-1 py-0.5 font-mono">{{ endpoint }}</code> 可正常响应后重试。
          </p>
          <button
            type="button"
            class="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
            @click="load"
          >
            重新加载
          </button>
        </div>

        <div
          v-else-if="products.length === 0"
          class="mx-auto max-w-md rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"
        >
          <p class="text-sm text-slate-600">暂无可展示的产品信息。</p>
          <button
            type="button"
            class="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
            @click="load"
          >
            重新加载
          </button>
        </div>

        <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ProductCard
            v-for="(product, index) in products"
            :key="product.id"
            :product="product"
            :index="index"
            @open="openDetail"
          />
        </div>
      </main>

      <footer
        class="mt-14 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center"
      >
        <p>企望信息 · 包装印刷行业智能制造解决方案</p>
        <p v-if="loadedAt">数据同步于 {{ loadedAt }}</p>
      </footer>
    </div>

    <ProductModal :product="activeProduct" @close="closeDetail" />
  </div>
</template>
