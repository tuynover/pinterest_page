'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Download, 
  ExternalLink, 
  Lock, 
  Search, 
  Filter, 
  Info, 
  Sparkles, 
  Check, 
  Copy, 
  ArrowRight,
  ShieldCheck,
  Moon,
  Sun,
  LayoutTemplate,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

// Interface representing a Product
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
}

// Fallback Mock Data (to show immediately if Supabase is not connected/configured yet)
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
  },
  {
    id: 'mock-4',
    title: 'Mẫu Portfolio Cá Nhân Cho Developer',
    description: 'Hồ sơ năng lực trực tuyến siêu ngầu cho lập trình viên. Đầy đủ các phần Giới thiệu, Kỹ năng, Dự án đã làm và Form liên hệ gửi email.',
    image_url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    type: 'paid',
    price: 99000,
    demo_url: 'https://dev-portfolio-demo.vercel.app',
    features: ['React & Next.js App Router', 'Framer Motion', 'Tailwind CSS', 'EmailJS Integration'],
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-5',
    title: 'Hệ Thống Form Đăng Ký / Đăng Nhập Đẹp Mắt',
    description: 'Thư viện form xác thực người dùng bao gồm đăng nhập, đăng ký, quên mật khẩu và xác thực 2 lớp (OTP) với hiệu ứng kiểm tra mật khẩu mạnh.',
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    type: 'free',
    download_url: 'https://github.com/example/auth-templates/archive/refs/heads/main.zip',
    price: 0,
    demo_url: 'https://auth-templates-demo.vercel.app',
    features: ['React & Tailwind', 'Form Validation', 'Clean Code', 'Responsive Layout'],
    created_at: new Date().toISOString(),
  },
  {
    id: 'mock-6',
    title: 'Giao Diện eCommerce Landing Page & Product List',
    description: 'Giao diện trang chủ bán hàng thương mại điện tử sang trọng. Tích hợp bộ lọc bên trái, danh sách sản phẩm dạng lưới, hiệu ứng zoom ảnh.',
    image_url: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80',
    type: 'paid',
    price: 149000,
    demo_url: 'https://fashion-shop-demo.vercel.app',
    features: ['React & Next.js', 'Dynamic Filter logic', 'Interactive Cart drawer', 'Tailwind CSS v4'],
    created_at: new Date().toISOString(),
  }
];

export default function LandingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'free' | 'paid'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [isDbFallback, setIsDbFallback] = useState(false);

  // Bank Info from environment variables or defaults
  const bankId = process.env.NEXT_PUBLIC_BANK_ID || 'vcb';
  const bankAccount = process.env.NEXT_PUBLIC_BANK_ACCOUNT || '1234567890';
  const bankAccountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'NGUYEN VAN A';

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          setProducts(data as Product[]);
          setIsDbFallback(false);
        } else {
          // If no products in database, use mock data
          setProducts(MOCK_PRODUCTS);
          setIsDbFallback(true);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh sách sản phẩm từ Supabase:', err);
        // Fallback to mock data if there is an error (e.g. database not configured)
        setProducts(MOCK_PRODUCTS);
        setIsDbFallback(true);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const handleCopyBankInfo = () => {
    const textToCopy = `Chuyen khoan: ${bankAccount} - Ngan hang: ${bankId.toUpperCase()} - Chu tai khoan: ${bankAccountName} - So tien: ${selectedProduct?.price} - Noi dung: MUA ${selectedProduct?.id.slice(0, 8)}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = filterType === 'all' || product.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen font-sans selection:bg-violet-500 selection:text-white">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-violet-600/10 via-fuchsia-600/5 to-transparent pointer-events-none" />
      <div className="absolute top-[200px] right-[10%] w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[400px] left-[5%] w-[250px] h-[250px] bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-950/80 border-b border-slate-900 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-to-tr from-violet-600 to-fuchsia-600 p-2 rounded-xl shadow-lg shadow-violet-500/20">
              <LayoutTemplate className="h-6 w-6 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400">
              UIStore.io
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#templates" className="hover:text-violet-400 transition-colors">Giao Diện</a>
            <a href="#features" className="hover:text-violet-400 transition-colors">Tính Năng</a>
            <a href="#faq" className="hover:text-violet-400 transition-colors">Hỏi Đáp</a>
          </nav>

          <div className="flex items-center space-x-4">
            <Link 
              href="/admin" 
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all duration-200"
            >
              Quản Trị viên
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {isDbFallback && (
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 text-amber-300 px-4 py-2 rounded-full text-xs mb-8 animate-pulse">
            <AlertCircle className="h-4 w-4" />
            <span>Chế độ Demo: Kết nối cơ sở dữ liệu Supabase chưa được cấu hình.</span>
          </div>
        )}

        <div className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-xs font-medium text-violet-400 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Thư viện mẫu giao diện & components chất lượng cao</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-tight text-white mb-6">
          Xây dựng trang web nhanh hơn với{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-500 to-indigo-400">
            Giao Diện & Components
          </span>{' '}
          đỉnh cao
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Tải xuống hàng loạt mã nguồn giao diện HTML/CSS, React, Tailwind miễn phí và có phí được tối ưu tốt nhất dành cho các lập trình viên.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <a
            href="#templates"
            className="w-full sm:w-auto px-8 py-4 font-semibold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl shadow-lg hover:shadow-violet-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Khám phá thư viện
          </a>
          <a
            href="#faq"
            className="w-full sm:w-auto px-8 py-4 font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white rounded-xl hover:bg-slate-800 transition-all duration-200"
          >
            Tìm hiểu thêm
          </a>
        </div>
      </section>

      {/* Main Showcase Section */}
      <section id="templates" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search & Filter Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-10 border-b border-slate-900 mb-10">
          <div>
            <h2 className="text-2xl font-bold text-white">Danh Sách Thiết Kế</h2>
            <p className="text-sm text-slate-400 mt-1">Lọc sản phẩm theo nhu cầu của bạn</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Tìm kiếm giao diện..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-850 rounded-xl text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-slate-200 placeholder-slate-550 transition-all duration-205"
              />
            </div>

            {/* Filter Buttons */}
            <div className="inline-flex bg-slate-900 border border-slate-850 p-1 rounded-xl">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  filterType === 'all'
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterType('free')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  filterType === 'free'
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Miễn Phí
              </button>
              <button
                onClick={() => setFilterType('paid')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  filterType === 'paid'
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Có Phí
              </button>
            </div>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500 mb-4"></div>
            <p className="text-slate-400 text-sm">Đang tải danh sách giao diện...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-slate-900 rounded-3xl">
            <Filter className="h-12 w-12 text-slate-650 mx-auto mb-4" />
            <p className="text-lg text-slate-300 font-semibold">Không tìm thấy sản phẩm nào</p>
            <p className="text-sm text-slate-500 mt-1">Hãy thử thay đổi từ khóa hoặc bộ lọc của bạn.</p>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div 
                key={product.id}
                className="group relative flex flex-col bg-slate-900/40 border border-slate-900 rounded-2xl overflow-hidden hover:border-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/5 transition-all duration-300"
              >
                {/* Product Image */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <img
                    src={product.image_url || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80'}
                    alt={product.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Badge */}
                  <div className="absolute top-4 left-4">
                    {product.type === 'free' ? (
                      <span className="bg-emerald-500/90 text-white backdrop-blur-sm text-[10px] tracking-wider font-extrabold uppercase px-2.5 py-1 rounded-md shadow-md">
                        MIỄN PHÍ
                      </span>
                    ) : (
                      <span className="bg-violet-600/90 text-white backdrop-blur-sm text-[10px] tracking-wider font-extrabold uppercase px-2.5 py-1 rounded-md shadow-md">
                        CÓ PHÍ
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors duration-200 line-clamp-1">
                    {product.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 line-clamp-2 leading-relaxed flex-grow">
                    {product.description}
                  </p>

                  {/* Features badges */}
                  <div className="flex flex-wrap gap-1.5 mt-4 mb-6">
                    {product.features?.slice(0, 3).map((feature, idx) => (
                      <span 
                        key={idx} 
                        className="bg-slate-900 text-slate-350 px-2 py-0.5 rounded text-[10px] font-medium"
                      >
                        {feature}
                      </span>
                    ))}
                    {product.features?.length > 3 && (
                      <span className="text-[10px] text-slate-500 self-center">
                        +{product.features.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Footer Card Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-900">
                    <div>
                      {product.type === 'free' ? (
                        <span className="text-xs font-semibold text-emerald-400">Tải miễn phí</span>
                      ) : (
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-500">Giá sở hữu</span>
                          <span className="text-base font-extrabold text-white">{formatPrice(product.price)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      {product.demo_url && (
                        <a
                          href={product.demo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 rounded-lg transition-colors"
                          title="Xem bản Demo"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}

                      {product.type === 'free' ? (
                        <a
                          href={product.download_url}
                          download
                          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-white text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg transition-all active:scale-95"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Tải Zip</span>
                        </a>
                      ) : (
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all active:scale-95 shadow-md shadow-violet-500/10"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Mua Bản Quyền</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* VietQR Payment Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">Mua Bản Quyền</h3>
                <p className="text-xs text-slate-400 mt-1">Quét mã QR qua ứng dụng ngân hàng (Mobile Banking) để tải file</p>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-slate-450 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 rounded-full transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Product short info */}
            <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl mb-6">
              <span className="text-xs text-slate-500">Sản phẩm thanh toán:</span>
              <div className="font-bold text-white mt-0.5">{selectedProduct.title}</div>
              <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-900/60">
                <span className="text-xs text-slate-400">Số tiền cần thanh toán:</span>
                <span className="text-lg font-black text-violet-400">{formatPrice(selectedProduct.price)}</span>
              </div>
            </div>

            {/* VietQR Code Display */}
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-inner mb-6 relative">
              <img
                src={`https://img.vietqr.io/image/${bankId}-${bankAccount}-compact.png?amount=${selectedProduct.price}&addInfo=${encodeURIComponent('MUA ' + selectedProduct.id.slice(0, 8))}&accountName=${encodeURIComponent(bankAccountName)}`}
                alt="Mã QR thanh toán VietQR"
                className="w-56 h-56 object-contain"
              />
              <div className="text-[10px] text-slate-400 mt-2 font-mono text-center">
                Mã chuyển khoản: <span className="font-bold text-slate-800">MUA {selectedProduct.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* Bank detail specifications */}
            <div className="space-y-2.5 text-xs text-slate-300 bg-slate-950/60 p-4 border border-slate-900 rounded-2xl">
              <div className="flex justify-between">
                <span className="text-slate-500">Ngân hàng:</span>
                <span className="font-semibold text-white uppercase">{bankId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Số tài khoản:</span>
                <span className="font-mono font-semibold text-white">{bankAccount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chủ tài khoản:</span>
                <span className="font-semibold text-white">{bankAccountName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nội dung chuyển khoản:</span>
                <span className="font-mono font-bold text-violet-400">MUA {selectedProduct.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* Copy button */}
            <div className="mt-6 flex space-x-3">
              <button
                onClick={handleCopyBankInfo}
                className="flex-1 flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-750 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                {copiedText ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>Đã sao chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Sao chép thông tin</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  alert('Hệ thống sẽ gửi file zip qua email của bạn hoặc vui lòng liên hệ admin kèm ảnh biên lai qua zalo/email để nhận file ngay.');
                }}
                className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3 rounded-xl font-semibold text-sm hover:from-violet-500 hover:to-fuchsia-500 transition-all shadow-lg shadow-violet-500/10"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Tôi đã chuyển</span>
              </button>
            </div>

            <div className="mt-4 flex items-center space-x-2 text-[10px] text-slate-500 justify-center">
              <Info className="h-3 w-3 flex-shrink-0" />
              <span>Hỗ trợ tải xuống tự động sau 1-3 phút khi hệ thống khớp lệnh.</span>
            </div>
          </div>
        </div>
      )}

      {/* Feature highlights */}
      <section id="features" className="py-20 bg-slate-900/20 border-t border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-white">Tại sao nên chọn UIStore.io?</h2>
            <p className="text-slate-400 mt-4">Cam kết mang lại chất lượng mã nguồn tốt nhất, chuẩn SEO và dễ sử dụng.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/40 border border-slate-900/60 p-8 rounded-2xl">
              <div className="bg-violet-600/10 text-violet-400 p-3 rounded-xl w-fit mb-6">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Mã Nguồn Sạch Sẽ</h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Được viết bởi các chuyên gia, cấu trúc thư mục rõ ràng, tối ưu hóa hiệu suất và dễ dàng chỉnh sửa lại theo ý thích.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-900/60 p-8 rounded-2xl">
              <div className="bg-fuchsia-600/10 text-fuchsia-400 p-3 rounded-xl w-fit mb-6">
                <Download className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Tải Xuống Tức Thì</h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Đối với các sản phẩm Miễn Phí, bạn chỉ cần một cú nhấp chuột để sở hữu file zip mà không cần đăng ký tài khoản phức tạp.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-900/60 p-8 rounded-2xl">
              <div className="bg-indigo-600/10 text-indigo-400 p-3 rounded-xl w-fit mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Giao Dịch An Toàn</h3>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Hệ thống thanh toán qua mã QR VietQR nhanh chóng, an toàn tuyệt đối. Hỗ trợ kỹ thuật 24/7 khi gặp sự cố tải file.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-extrabold text-white text-center mb-12">Những câu hỏi thường gặp</h2>
        
        <div className="space-y-6">
          <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
            <h4 className="font-bold text-white text-base">Sau khi quét mã QR thanh toán thì làm sao để tải file?</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Sau khi chuyển khoản thành công đúng nội dung (ví dụ: MUA mock-1), hệ thống sẽ đối soát tự động. Trong lúc chờ đối soát, bạn hãy nhấn nút "Tôi đã chuyển" để nhận được link tải trực tiếp hoặc gửi thông tin hỗ trợ từ admin qua Zalo của shop.
            </p>
          </div>

          <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
            <h4 className="font-bold text-white text-base">Tôi có thể sử dụng các giao diện miễn phí vào mục đích thương mại không?</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Có. Tất cả các template miễn phí trên UIStore.io đều được cấp phép dưới dạng giấy phép MIT. Bạn có thể sử dụng cho cá nhân lẫn các dự án khách hàng thương mại mà không cần xin phép.
            </p>
          </div>

          <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl">
            <h4 className="font-bold text-white text-base">Làm thế nào để tôi có thể cập nhật hoặc đăng bán giao diện của mình?</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Chúng tôi cung cấp trang quản trị dành riêng cho chủ sở hữu để đăng tải sản phẩm mới hoặc sửa đường link tải về. Vui lòng ấn vào nút "Quản Trị viên" ở góc trên cùng bên phải để đăng nhập hệ thống quản trị.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 mt-auto py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="bg-violet-600 p-1.5 rounded-lg">
              <LayoutTemplate className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-white text-base">UIStore.io</span>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} UIStore.io. Thiết kế & phát triển bởi Antigravity.
          </p>

          <div className="flex space-x-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white transition-colors">
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
