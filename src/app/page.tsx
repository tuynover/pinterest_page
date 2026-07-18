'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Search, 
  Filter, 
  Sparkles, 
  LayoutTemplate,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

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
  language?: string;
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
  const [isDbFallback, setIsDbFallback] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          setProducts(data as Product[]);
          setIsDbFallback(false);
        } else {
          setProducts(MOCK_PRODUCTS);
          setIsDbFallback(true);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh sách sản phẩm từ Supabase:', err);
        setProducts(MOCK_PRODUCTS);
        setIsDbFallback(true);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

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
    <div className="bg-slate-50 text-slate-800 min-h-screen font-sans selection:bg-indigo-600 selection:text-white">
      {/* Background decorations - subtle, elegant, light gradients */}
      <div className="absolute top-0 left-0 w-full h-[550px] bg-gradient-to-b from-indigo-50/70 via-slate-50/20 to-transparent pointer-events-none" />
      <div className="absolute top-[150px] right-[10%] w-[350px] h-[350px] bg-sky-100/50 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[350px] left-[5%] w-[300px] h-[300px] bg-indigo-100/50 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-slate-200/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <img src="/logo.png" alt="Tuynover Studio Logo" className="h-9 w-9 object-contain rounded-lg" />
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Tuynover Studio
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600">
            <a href="#templates" className="hover:text-indigo-600 transition-colors">Giao Diện</a>
            <a href="#features" className="hover:text-indigo-600 transition-colors">Tính Năng</a>
          </nav>

          <div className="flex items-center space-x-4">
            <Link 
              href="/admin" 
              className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Quản Trị viên
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {isDbFallback && (
          <div className="inline-flex items-center space-x-2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-1.5 rounded-full text-xs mb-8">
            <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse" />
            <span>Chế độ Demo: Kết nối cơ sở dữ liệu Supabase chưa được cấu hình.</span>
          </div>
        )}

        <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-100 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-700 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Thư viện mẫu giao diện & components chất lượng cao</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight text-slate-900 mb-6">
          Xây dựng trang web nhanh hơn với{' '}
          <span className="text-indigo-600">
            Giao Diện & Components
          </span>{' '}
          tinh tế nhất
        </h1>

        <p className="text-base text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Tải xuống hàng loạt mã nguồn giao diện HTML/CSS, React, Tailwind chất lượng cao. Đầy đủ các bản miễn phí và bản có phí được thiết kế chuyên nghiệp.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <a
            href="#templates"
            className="w-full sm:w-auto px-7 py-3.5 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-lg active:scale-[0.98] transition-all duration-200"
          >
            Khám phá thư viện
          </a>
        </div>
      </section>

      {/* Main Showcase Section */}
      <section id="templates" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search & Filter Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-200 mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Danh Sách Thiết Kế</h2>
            <p className="text-xs text-slate-450 mt-1">Lọc sản phẩm theo nhu cầu của bạn</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm kiếm giao diện..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-700 placeholder-slate-400 transition-all"
              />
            </div>

            {/* Filter Buttons */}
            <div className="inline-flex bg-slate-200/60 p-1 rounded-xl">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  filterType === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterType('free')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  filterType === 'free'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Miễn Phí
              </button>
              <button
                onClick={() => setFilterType('paid')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  filterType === 'paid'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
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
            <div className="inline-block animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-slate-400 text-xs">Đang tải danh sách giao diện...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-slate-200 rounded-2xl bg-white">
            <Filter className="h-10 w-10 text-slate-350 mx-auto mb-4" />
            <p className="text-base text-slate-800 font-semibold">Không tìm thấy sản phẩm nào</p>
            <p className="text-xs text-slate-450 mt-1">Hãy thử thay đổi từ khóa hoặc bộ lọc của bạn.</p>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div 
                key={product.id}
                className="group flex flex-col bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Product Image Link */}
                <Link href={`/templates/${product.id}`} className="relative aspect-video w-full overflow-hidden bg-slate-100 block">
                  <img
                    src={product.image_url || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80'}
                    alt={product.title}
                    className="object-cover w-full h-full group-hover:scale-102 transition-transform duration-300"
                  />
                  {/* Badge */}
                  <div className="absolute top-3.5 left-3.5 flex flex-col space-y-1 items-start">
                    {product.type === 'free' ? (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 text-[10px] tracking-wide font-extrabold uppercase px-2 py-0.5 rounded-md shadow-sm">
                        Free
                      </span>
                    ) : (
                      <span className="bg-indigo-50 text-indigo-755 border border-indigo-200 text-[10px] tracking-wide font-extrabold uppercase px-2 py-0.5 rounded-md shadow-sm">
                        Premium
                      </span>
                    )}
                    <span className="bg-slate-900/80 text-white backdrop-blur-xs text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wider">
                      {product.language || 'React'}
                    </span>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-5 flex flex-col flex-grow">
                  <Link href={`/templates/${product.id}`} className="block group-hover:text-indigo-600 transition-colors duration-200">
                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                      {product.title}
                    </h3>
                  </Link>
                  {product.description && (
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed flex-grow">
                      {product.description}
                    </p>
                  )}

                  {/* Features badges */}
                  <div className="flex flex-wrap gap-1.5 mt-4 mb-5">
                    {product.features?.slice(0, 3).map((feature, idx) => (
                      <span 
                        key={idx} 
                        className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-medium"
                      >
                        {feature}
                      </span>
                    ))}
                    {product.features?.length > 3 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{product.features.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Footer Card Actions */}
                  <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                    <div>
                      {product.type === 'free' ? (
                        <span className="text-xs font-bold text-emerald-600">Miễn phí</span>
                      ) : (
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400">Giá bán</span>
                          <span className="text-sm font-extrabold text-slate-900">{formatPrice(product.price)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      <Link
                        href={`/templates/${product.id}`}
                        className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-95 shadow-sm shadow-indigo-600/10"
                      >
                        <span>Xem chi tiết</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature highlights */}
      <section id="features" className="py-20 bg-white border-t border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl font-extrabold text-slate-900">Tại sao nên chọn Tuynover Studio?</h2>
            <p className="text-sm text-slate-500 mt-3">Cam kết mang lại chất lượng mã nguồn tinh giản, dễ sửa đổi, và tối ưu nhất.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 border border-slate-200/50 p-7 rounded-2xl">
              <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg w-fit mb-5">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Mã Nguồn Tinh Tế</h3>
              <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                Được viết sạch sẽ, dễ hiểu, các class Tailwind chuẩn hóa giúp bạn dễ dàng chỉnh sửa lại theo ý thích mà không tốn công sức.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 p-7 rounded-2xl">
              <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg w-fit mb-5">
                <LayoutTemplate className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Xem Chi Tiết Đầy Đủ</h3>
              <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                Xem trực tiếp cấu trúc từng trang, các thành phần của bộ giao diện trước khi quyết định tải về một cách chi tiết nhất.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 p-7 rounded-2xl">
              <div className="bg-indigo-555/10 text-indigo-600 p-2.5 rounded-lg w-fit mb-5">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Thanh Toán Trực Quan</h3>
              <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                Hệ thống quét mã QR VietQR thông minh tự động điền sẵn số tài khoản và giá tiền sản phẩm, giúp giao dịch chính xác tức thì.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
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
