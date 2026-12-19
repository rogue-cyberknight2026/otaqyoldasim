import { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let friendly = 'Gözlənilməz xəta baş verdi. Zəhmət olmasa səhifəni yeniləyin.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.includes('Quota exceeded')) {
        friendly =
          'Günlük sorğu limiti dolub. Zəhmət olmasa sabah yenidən cəhd edin.';
      } else if (parsed?.error?.includes('Missing or insufficient permissions')) {
        friendly =
          'Bu əməliyyat üçün icazəniz yoxdur və ya sessiya yenilənməlidir.';
      }
    } catch {
      // plain runtime error
    }
    return { hasError: true, message: friendly };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#F8F9FB] px-4">
          <div className="w-full max-w-md bg-white border border-[#132A51]/10 rounded-2xl p-6 text-center">
            <h1 className="font-display text-lg font-bold text-[#132A51]">
              Bir problem yarandı
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Səhifəni yenilə
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
