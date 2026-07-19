'use client';

import React, { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Download, 
  ExternalLink, 
  Lock, 
  Check, 
  Copy, 
  ShieldCheck,
  LayoutTemplate,
  Info,
  Calendar,
  Layers,
  ChevronLeft
} from 'lucide-react';
import Link from 'next/link';

interface ContentBlock {
  title: string;
  image_url: string;
  content: string;
}

interface Product {
  id: string;
  title: string;
  description: string;
  image_url: string;
  type: 'free' | 'paid';
  download_url?: string;
  price: number;
  demo_url?: string;
  features: string[];
  created_at: string;
  content_blocks?: ContentBlock[];
  language?: string;
  views_count?: number;
  downloads_count?: number;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'mock-1',
    title: 'Giao Diện SaaS Dashboard Premium',
    description: 'Bản mẫu trang quản trị doanh nghiệp cao cấp với đầy đủ biểu đồ, quản lý người dùng, cài đặt hệ thống và chế độ tối.',
    image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    type: 'paid',
    price: 199000,
    demo_url: 'https://admin-dashboard-demo.vercel.app',
    features: ['Next.js 15', 'Tailwind CSS v4', 'ApexCharts', 'Framer Motion', 'Fully Responsive'],
    created_at: new Date().toISOString(),
    language: 'Next.js',
    content_blocks: [
      {
        title: '1. Giao diện Tổng quan Dashboard (Homepage)',
        image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
        content: 'Trang Dashboard chính hiển thị các biểu đồ thống kê trực quan về doanh thu, lượt truy cập và tỷ lệ chuyển đổi hàng tháng. Tích hợp sẵn ApexCharts cho biểu đồ hoạt động mượt mà và tương thích tốt trên mọi thiết bị di động.'
      },
      {
        title: '2. Quản lý Người dùng (Users Management)',
        image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
        content: 'Bảng quản lý người dùng chuyên nghiệp hỗ trợ hiển thị danh sách dạng lưới, phân trang tự động, bộ lọc tìm kiếm nâng cao theo tên/vai trò. Tích hợp sẵn các nút thao tác nhanh như sửa đổi, khóa tài khoản hoặc phân quyền thành viên.'
      },
      {
        title: '3. Cài đặt Cấu hình Hệ thống (System Settings)',
        image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
        content: 'Trang cấu hình chi tiết cho phép thiết lập thông tin hồ sơ cá nhân, liên kết các tài khoản mạng xã hội, chỉnh sửa bảo mật 2 lớp và tùy biến giao diện sáng/tối của toàn bộ hệ thống.'
      }
    ]
  },
  {
    id: 'mock-2',
    title: 'Landing Page Tiền Mã Hóa Crypto',
    description: 'Trang chủ giới thiệu ví tiền điện tử và sàn giao dịch. Thiết kế Glassmorphism hiện đại thu hút người dùng ngay từ cái nhìn đầu tiên.',
    image_url: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&w=800&q=80',
    type: 'free',
    download_url: 'https://github.com/example/crypto-landing/archive/refs/heads/main.zip',
    price: 0,
    demo_url: 'https://crypto-landing-demo.vercel.app',
    features: ['HTML5 & Vanilla CSS', 'Interactive Charts', 'Sleek Animations', 'Light/Dark support'],
    created_at: new Date().toISOString(),
    language: 'HTML/CSS',
    content_blocks: [
      {
        title: '1. Giao diện trang chủ (Landing Hero Section)',
        image_url: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&w=800&q=80',
        content: 'Hero Banner với hiệu ứng Glassmorphism lơ lửng cực ngầu. Thiết kế tập trung vào việc tạo lòng tin cho người dùng bằng các thông số minh bạch, biểu đồ trực tiếp giá trị của các đồng tiền mã hóa hàng đầu.'
      },
      {
        title: '2. Tính năng bảo mật và các đặc tính của ví',
        image_url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
        content: 'Phần giới thiệu các công nghệ bảo mật cao cấp (Mã hóa đầu cuối, xác thực đa yếu tố). Thiết kế dạng lưới tối giản giúp khách hàng dễ tiếp cận các tính năng công nghệ cốt lõi của ví điện tử.'
      }
    ]
  },
  {
    id: 'mock-3',
    title: 'Bộ Thành Phần Bảng Giá SaaS (Pricing Grid)',
    description: '6 mẫu thiết kế bảng giá gói dịch vụ khác nhau cực đẹp, có nút chuyển đổi thanh toán theo năm/tháng và các hiệu ứng hover ấn tượng.',
    image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    type: 'free',
    download_url: 'https://github.com/example/pricing-components/archive/refs/heads/main.zip',
    price: 0,
    demo_url: 'https://pricing-components-demo.vercel.app',
    features: ['Tailwind CSS v4', 'React/Next.js', 'Clean & Accessible HTML', 'Dynamic Toggle Switch'],
    created_at: new Date().toISOString(),
    language: 'React',
    content_blocks: [
      {
        title: '1. Mẫu Bảng giá 3 cột tiêu chuẩn',
        image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
        content: 'Mẫu thiết kế phổ biến nhất cho các phần mềm SaaS, làm nổi bật gói dịch vụ khuyên dùng ở giữa (Popular tag) bằng hiệu ứng bóng đổ và bo góc lớn hơn nhằm thúc đẩy chuyển đổi.'
      },
      {
        title: '2. Mẫu So sánh tính năng chi tiết (Comparison Table)',
        image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
        content: 'Bảng so sánh chi tiết từng tính năng nhỏ của mỗi gói. Phù hợp cho các doanh nghiệp cung cấp nhiều gói dịch vụ phức tạp cần minh bạch thông tin sản phẩm.'
      }
    ]
  }
];

export default function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedText, setCopiedText] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const bankId = process.env.NEXT_PUBLIC_BANK_ID || 'vcb';
  const bankAccount = process.env.NEXT_PUBLIC_BANK_ACCOUNT || '1234567890';
  const bankAccountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'NGUYEN VAN A';

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        // Try fetching from database first
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          setProduct(data as Product);
          supabase.rpc('increment_views', { product_id: id }).then(({ error }) => {
            if (error) console.error('Error incrementing views:', error);
          });
        } else {
          // Check fallback
          const mock = MOCK_PRODUCTS.find(p => p.id === id);
          setProduct(mock || null);
        }
      } catch (err) {
        console.warn('Supabase fetch failed or row not found. Using fallback mock.', err);
        const mock = MOCK_PRODUCTS.find(p => p.id === id);
        setProduct(mock || MOCK_PRODUCTS[0]);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  const handleCopyBankInfo = () => {
    if (!product) return;
    const textToCopy = `Chuyen khoan: ${bankAccount} - Ngan hang: ${bankId.toUpperCase()} - Chu tai khoan: ${bankAccountName} - So tien: ${product.price} - Noi dung: MUA ${product.id.slice(0, 8)}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const handleDownload = () => {
    if (!product) return;
    
    // Trigger database count in the background without blocking the window.open call stack
    if (product.id && !product.id.startsWith('mock-')) {
      supabase.rpc('increment_downloads', { product_id: product.id }).then(({ error }) => {
        if (error) console.error('Error incrementing downloads:', error);
      });
    }
    
    if (product.download_url) {
      window.open(product.download_url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-800 flex items-center justify-center font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-800 flex flex-col items-center justify-center font-sans p-4">
        <div className="text-lg font-bold text-slate-900">Không tìm thấy giao diện</div>
        <p className="text-xs text-slate-550 mt-1.5 mb-6">Sản phẩm này không tồn tại hoặc đã bị gỡ bỏ.</p>
        <Link href="/" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-sm">
          Quay lại Trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen font-sans selection:bg-indigo-600 selection:text-white">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-[450px] bg-gradient-to-b from-indigo-50/70 via-slate-50/20 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-slate-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <img src="/logo.png" alt="Tuynover Studio Logo" className="h-9 w-9 object-contain rounded-lg" />
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Tuynover Studio
            </span>
          </Link>

          <Link 
            href="/" 
            className="px-3.5 py-1.5 text-xs font-bold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50/70 transition-colors"
          >
            Quay lại thư viện
          </Link>
        </div>
      </header>

      {/* Article Detail Layout */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Back Link */}
        <Link href="/" className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-750 transition-colors mb-6">
          <ChevronLeft className="h-4 w-4" />
          <span>Quay lại danh sách</span>
        </Link>

        {/* Title area */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {product.type === 'free' ? (
              <span className="bg-emerald-50 text-emerald-750 border border-emerald-200 text-[10px] tracking-wide font-extrabold uppercase px-2.5 py-0.5 rounded">
                Miễn Phí
              </span>
            ) : (
              <span className="bg-indigo-50 text-indigo-755 border border-indigo-200 text-[10px] tracking-wide font-extrabold uppercase px-2.5 py-0.5 rounded">
                Bản Premium
              </span>
            )}
            <span className="bg-slate-900 text-white text-[10px] tracking-wide font-extrabold uppercase px-2.5 py-0.5 rounded">
              {product.language || 'React'}
            </span>
            <span className="text-[10px] text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded inline-flex items-center space-x-1">
              <Calendar className="h-3 w-3 text-slate-400" />
              <span>{new Date(product.created_at).toLocaleDateString('vi-VN')}</span>
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
            {product.title}
          </h1>
          
          {product.description && (
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Features */}
          <div className="flex flex-wrap gap-1.5 mt-5">
            {product.features?.map((feature, index) => (
              <span key={index} className="bg-slate-100 text-slate-600 text-[10px] px-2.5 py-1 rounded-lg font-semibold">
                {feature}
              </span>
            ))}
          </div>

          {/* --- TOP CTA ROW (Đầu bài viết) --- */}
          <div className="mt-8 pt-6 border-t border-slate-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Tình trạng tải về</span>
              {product.type === 'free' ? (
                <span className="text-base font-extrabold text-emerald-600">Miễn Phí (Zip File)</span>
              ) : (
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-base font-extrabold text-slate-900">{formatPrice(product.price)}</span>
                  <span className="text-[10px] text-slate-450 font-semibold">/ Sở hữu trọn đời</span>
                </div>
              )}
            </div>

            <div className="flex space-x-3 w-full sm:w-auto">
              {product.demo_url && (
                <a
                  href={product.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 sm:flex-initial flex items-center justify-center space-x-1.5 px-4 py-2 border border-slate-200 hover:border-slate-350 text-slate-705 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Xem Demo trực tiếp</span>
                </a>
              )}

              {product.type === 'free' ? (
                <button
                  onClick={handleDownload}
                  className="flex-1 sm:flex-initial flex items-center justify-center space-x-1.5 px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm shadow-indigo-600/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải File ZIP ngay</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsQrModalOpen(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center space-x-1.5 px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Mua Bản Quyền</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Product Image Banner */}
        {product.image_url && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-sm overflow-hidden mb-8">
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-3">Hình ảnh tổng quan</span>
            <div className="relative aspect-video w-full overflow-hidden bg-slate-100 rounded-xl border border-slate-100">
              <img
                src={product.image_url}
                alt={product.title}
                className="object-cover w-full h-full"
              />
            </div>
          </div>
        )}

        {/* --- ARTICLE BODY SECTIONS (Nội dung chi tiết) --- */}
        <article className="space-y-8 mb-8">
          {product.content_blocks && product.content_blocks.length > 0 ? (
            product.content_blocks.map((block, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden">
                <h3 className="text-sm font-extrabold text-slate-900 mb-3.5">{block.title}</h3>
                
                {block.image_url && (
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100 rounded-xl mb-4 border border-slate-100">
                    <img 
                      src={block.image_url} 
                      alt={block.title} 
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}
                
                {block.content && (
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {block.content}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center py-10">
              <Layers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-800 font-bold">Chưa có bài viết giới thiệu chi tiết</p>
              <p className="text-[10px] text-slate-450 mt-1">Giao diện này hiện chưa có nội dung mô tả chi tiết từng phần.</p>
            </div>
          )}
        </article>

        {/* --- BOTTOM CTA ROW (Cuối bài viết) --- */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <h4 className="text-sm font-bold text-slate-900">Sở hữu ngay mẫu thiết kế này</h4>
            <p className="text-xs text-slate-500 mt-1">Đầy đủ mã nguồn, tải xuống và cấu hình nhanh chóng.</p>
          </div>

          <div className="flex space-x-3 w-full sm:w-auto justify-end">
            {product.type === 'free' ? (
              <button
                onClick={handleDownload}
                className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md shadow-indigo-600/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải Bản Miễn Phí (Zip)</span>
              </button>
            ) : (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Mua Bản Quyền ({formatPrice(product.price)})</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* VietQR Payment Modal */}
      {isQrModalOpen && product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal header */}
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900">Mua Bản Quyền</h3>
                <p className="text-xs text-slate-450 mt-0.5">Quét mã QR qua ứng dụng ngân hàng để tải file tự động</p>
              </div>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200/70 p-1 rounded-full transition-colors"
              >
                <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Product short info */}
            <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl mb-5">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Tên sản phẩm:</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{product.title}</div>
              <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200/60">
                <span className="text-xs text-slate-500 font-medium">Thanh toán:</span>
                <span className="text-base font-black text-indigo-600">{formatPrice(product.price)}</span>
              </div>
            </div>

            {/* VietQR Code Display */}
            <div className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-100 rounded-xl shadow-inner mb-5 relative">
              <img
                src={`https://img.vietqr.io/image/${bankId}-${bankAccount}-compact.png?amount=${product.price}&addInfo=${encodeURIComponent('MUA ' + product.id.slice(0, 8))}&accountName=${encodeURIComponent(bankAccountName)}`}
                alt="Mã QR thanh toán VietQR"
                className="w-48 h-48 object-contain"
              />
              <div className="text-[10px] text-slate-550 mt-2 font-mono text-center">
                Mã chuyển khoản: <span className="font-bold text-slate-800">MUA {product.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* Bank detail specifications */}
            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 border border-slate-150 rounded-xl">
              <div className="flex justify-between">
                <span className="text-slate-400">Ngân hàng:</span>
                <span className="font-bold text-slate-900 uppercase">{bankId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Số tài khoản:</span>
                <span className="font-mono font-bold text-slate-900">{bankAccount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Chủ tài khoản:</span>
                <span className="font-bold text-slate-900">{bankAccountName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Nội dung CK:</span>
                <span className="font-mono font-bold text-indigo-600">MUA {product.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* Copy button */}
            <div className="mt-5 flex space-x-3">
              <button
                onClick={handleCopyBankInfo}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-white hover:bg-slate-55 text-slate-700 border border-slate-200 py-2 rounded-xl font-bold text-xs transition-all"
              >
                {copiedText ? (
                  <>
                    <Check className="h-4.5 w-4.5 text-emerald-600" />
                    <span>Đã sao chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4.5 w-4.5" />
                    <span>Sao chép thông tin</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  alert('Vui lòng hoàn thành chuyển khoản. Hệ thống sẽ kiểm tra khớp giao dịch hoặc bạn có thể chụp ảnh giao dịch gửi admin để nhận file ngay.');
                }}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl font-bold text-xs transition-all shadow-md shadow-indigo-600/10"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>Tôi đã chuyển</span>
              </button>
            </div>

            <div className="mt-4 flex items-center space-x-1.5 text-[10px] text-slate-400 justify-center">
              <Info className="h-3 w-3 flex-shrink-0" />
              <span>Hỗ trợ tải xuống sau 1-3 phút khi khớp giao dịch tự động.</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center space-x-2">
            <img src="/logo.png" alt="Tuynover Studio Logo" className="h-6 w-6 object-contain rounded-md" />
            <span className="font-bold text-slate-900 text-sm">Tuynover Studio</span>
          </div>

          <p className="text-[11px] text-slate-400">
            © {new Date().getFullYear()} Tuynover Studio. Phát triển bởi Antigravity.
          </p>

          <div className="flex space-x-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-600 transition-colors">
              <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
