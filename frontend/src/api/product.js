const RAW_BASE = import.meta.env.VITE_API_BASE_URL || '';
const API_BASE = RAW_BASE.replace(/\/+$/, '');

export const API_ENDPOINT = `${API_BASE}/api/products`;

export class ApiError extends Error {
  constructor(message, { status = 0, cause = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.cause = cause;
  }
}

export async function fetchProducts({ signal, timeout = 60000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), timeout);

  const onExternalAbort = () => controller.abort(signal.reason);
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason);
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(API_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new ApiError(`接口返回异常状态 ${res.status}`, { status: res.status });
    }

    const payload = await res.json();

    if (payload.code !== 0 || !Array.isArray(payload.data)) {
      throw new ApiError(payload.message || '返回数据结构不符合预期');
    }

    return {
      data: payload.data,
      total: typeof payload.total === 'number' ? payload.total : payload.data.length,
      endpoint: API_ENDPOINT,
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') {
      const reason = err.reason && err.reason.message === 'timeout' ? '请求超时' : '请求被取消';
      throw new ApiError(`${reason}，未能从后端取到产品数据`, { cause: err });
    }
    throw new ApiError('无法连接后端 API，请确认后端已启动或稍后重试', { cause: err });
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}
