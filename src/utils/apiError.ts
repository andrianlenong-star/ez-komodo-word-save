export type ApiErrorCategory =
  | 'endpoint_not_found'
  | 'not_found'
  | 'network'
  | 'database'
  | 'unauthenticated'
  | 'forbidden'
  | 'server'
  | 'validation';

export interface FormatApiErrorContext {
  status?: number;
  url: string;
  featureName: string;
  serverError?: string;
  isNetworkError?: boolean;
}

export class ApiClientError extends Error {
  status?: number;
  url: string;
  featureName: string;
  category: ApiErrorCategory;

  constructor(
    message: string,
    opts: {
      status?: number;
      url: string;
      featureName: string;
      category: ApiErrorCategory;
    },
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = opts.status;
    this.url = opts.url;
    this.featureName = opts.featureName;
    this.category = opts.category;
  }
}

const DB_ERROR_PATTERN =
  /no such table|no such column|sqlite_error|sql error|relation .* does not exist|does not exist in database|konfigurasi database/i;

export function classifyAndFormatApiError(ctx: FormatApiErrorContext): {
  category: ApiErrorCategory;
  message: string;
} {
  const cleanServerError = ctx.serverError?.trim() || '';

  if (ctx.isNetworkError) {
    return {
      category: 'network',
      message: `Tidak dapat terhubung ke server untuk fitur ${ctx.featureName}. Periksa koneksi internet Anda atau pastikan layanan backend sedang aktif.`,
    };
  }

  if (cleanServerError && DB_ERROR_PATTERN.test(cleanServerError)) {
    return {
      category: 'database',
      message: `Konfigurasi tabel atau skema database bermasalah saat memproses ${ctx.featureName} (${cleanServerError}). Pastikan migrasi dan tabel database telah tersedia.`,
    };
  }

  if (ctx.status === 401) {
    const needsGenericLoginHint =
      !cleanServerError || /autentikasi diperlukan|sesi berakhir/i.test(cleanServerError);
    return {
      category: 'unauthenticated',
      message: needsGenericLoginHint
        ? `Anda belum masuk atau sesi login berakhir. Silakan login terlebih dahulu untuk mengakses fitur ${ctx.featureName}.`
        : cleanServerError,
    };
  }

  if (ctx.status === 403) {
    return {
      category: 'forbidden',
      message: cleanServerError
        ? `${cleanServerError} (Fitur: ${ctx.featureName})`
        : `Akun Anda tidak memiliki izin untuk mengakses fitur ${ctx.featureName}.`,
    };
  }

  if (ctx.status === 404) {
    const isMissingEndpoint =
      !cleanServerError || /^endpoint api tidak ditemukan\.?$/i.test(cleanServerError);

    if (isMissingEndpoint) {
      return {
        category: 'endpoint_not_found',
        message: `Layanan backend untuk fitur ${ctx.featureName} (${ctx.url}) tidak ditemukan (404). Pastikan route API server aktif dan ikut ter-deploy.`,
      };
    }

    return {
      category: 'not_found',
      message: cleanServerError,
    };
  }

  if (ctx.status && ctx.status >= 500) {
    return {
      category: 'server',
      message: cleanServerError
        ? `Gangguan server saat memproses ${ctx.featureName} (${ctx.status}): ${cleanServerError}`
        : `Server mengalami gangguan saat memproses ${ctx.featureName} (${ctx.status}). Silakan coba beberapa saat lagi.`,
    };
  }

  return {
    category: 'validation',
    message:
      cleanServerError ||
      `Permintaan pada fitur ${ctx.featureName} tidak dapat diproses${ctx.status ? ` (${ctx.status})` : ''}.`,
  };
}

export function buildApiClientError(ctx: FormatApiErrorContext): ApiClientError {
  const { category, message } = classifyAndFormatApiError(ctx);
  return new ApiClientError(message, {
    status: ctx.status,
    url: ctx.url,
    featureName: ctx.featureName,
    category,
  });
}
