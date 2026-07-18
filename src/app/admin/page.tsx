'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Plus, 
  Edit, 
  Trash2, 
  LogOut, 
  Lock, 
  ArrowLeft, 
  Check, 
  AlertCircle, 
  Globe, 
  FileArchive, 
  Info,
  DollarSign,
  PlusCircle,
  X,
  Upload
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
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [productType, setProductType] = useState<'free' | 'paid'>('free');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [demoUrl, setDemoUrl] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');

  // Check auth session
  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
      if (session) {
        fetchProducts();
      }
    }
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session) {
        fetchProducts();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch products
  async function fetchProducts() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data as Product[]);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw error;
      }
    } catch (err: any) {
      setAuthError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email/mật khẩu.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setProducts([]);
  };

  // Open Modal for Add
  const openAddModal = () => {
    setEditingProduct(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setProductType('free');
    setDownloadUrl('');
    setPrice(0);
    setDemoUrl('');
    setFeaturesInput('React, Tailwind CSS, Responsive');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setTitle(product.title || '');
    setDescription(product.description || '');
    setImageUrl(product.image_url || '');
    setProductType(product.type || 'free');
    setDownloadUrl(product.download_url || '');
    setPrice(product.price || 0);
    setDemoUrl(product.demo_url || '');
    setFeaturesInput(product.features ? product.features.join(', ') : '');
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle Delete
  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này? Thao tác này không thể hoàn tác.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setProducts(products.filter(p => p.id !== id));
    } catch (err: any) {
      alert('Lỗi khi xóa sản phẩm: ' + err.message);
    }
  };

  // Handle Save (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    if (!title.trim()) {
      setFormError('Tiêu đề sản phẩm không được để trống.');
      setFormLoading(false);
      return;
    }

    const features = featuresInput
      .split(',')
      .map(item => item.trim())
      .filter(item => item !== '');

    const productPayload = {
      title,
      description,
      image_url: imageUrl,
      type: productType,
      download_url: productType === 'free' ? downloadUrl : null,
      price: productType === 'paid' ? Number(price) : 0,
      demo_url: demoUrl || null,
      features
    };

    try {
      if (editingProduct) {
        // Update existing product
        const { data, error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', editingProduct.id)
          .select();

        if (error) throw error;
        
        // Refresh products list
        await fetchProducts();
      } else {
        // Insert new product
        const { data, error } = await supabase
          .from('products')
          .insert([productPayload])
          .select();

        if (error) throw error;
        
        await fetchProducts();
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Lỗi khi lưu sản phẩm. Vui lòng thử lại.');
    } finally {
      setFormLoading(false);
    }
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  // Loading Session State
  if (isAuthenticated === null) {
    return (
      <div className="bg-slate-950 min-h-screen text-slate-100 flex items-center justify-center font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  // --- LOGIN VIEW ---
  if (!isAuthenticated) {
    return (
      <div className="bg-slate-950 min-h-screen text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative font-sans">
        {/* Background gradients */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-violet-955/10 via-slate-950/20 to-transparent pointer-events-none" />
        <div className="absolute w-[300px] h-[300px] bg-violet-600/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="mb-8 flex items-center space-x-2">
          <Link href="/" className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm font-medium">Quay lại Trang chủ</span>
          </Link>
        </div>

        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-600 to-fuchsia-600" />
          
          <div className="text-center mb-8">
            <div className="inline-flex bg-violet-650/10 p-3 rounded-2xl mb-4 text-violet-400">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-white">Quản Trị Hệ Thống</h2>
            <p className="text-xs text-slate-450 mt-1">Đăng nhập tài khoản quản trị viên của bạn</p>
          </div>

          {authError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-2xl flex items-start space-x-2.5 mb-6 text-sm">
              <AlertCircle className="h-4.5 w-4.5 mt-0.5 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Admin</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@uistore.io"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-slate-200 placeholder-slate-600 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-slate-200 placeholder-slate-650 transition-all text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold py-3.5 rounded-xl hover:from-violet-500 hover:to-fuchsia-500 transition-all focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/10 text-sm mt-2"
            >
              {authLoading ? 'Đang xác thực...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD VIEW ---
  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
                UIStore.io Admin
              </span>
            </Link>
            <Link href="/" className="text-xs font-medium text-slate-400 hover:text-white flex items-center space-x-1.5 transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Xem trang ngoài</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 text-xs font-semibold text-slate-450 hover:text-white bg-slate-850 hover:bg-slate-800 px-3.5 py-2 rounded-lg border border-slate-800 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Title area */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Quản Lý Danh Sách Giao Diện</h1>
            <p className="text-sm text-slate-400 mt-1">Cập nhật link tải zip, mô tả và giá bán tại đây</p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center space-x-2 bg-violet-650 hover:bg-violet-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-violet-650/15"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Thêm sản phẩm mới</span>
          </button>
        </div>

        {/* Info panel */}
        <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-2xl mb-8 flex items-start space-x-3 text-xs text-slate-350 leading-relaxed">
          <Info className="h-5 w-5 text-violet-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">Lưu ý:</span> Khi bạn sửa hoặc tạo mới sản phẩm, trang Landing Page ở ngoài sẽ cập nhật thông tin ngay lập tức (Realtime). Link tải zip của các sản phẩm miễn phí (Free) cần được dán đầy đủ và chính xác dưới dạng file nén. Đối với sản phẩm trả phí (Paid), khách hàng sẽ chuyển khoản đến tài khoản ngân hàng của bạn hiển thị trên QR code.
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-24 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500 mb-3"></div>
              <p className="text-slate-400 text-xs">Đang tải danh sách...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center">
              <PlusCircle className="h-12 w-12 text-slate-700 mx-auto mb-4" />
              <p className="text-base text-slate-300 font-semibold">Chưa có sản phẩm nào</p>
              <p className="text-xs text-slate-500 mt-1">Bấm nút "Thêm sản phẩm mới" ở trên để bắt đầu nhập sản phẩm đầu tiên.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-850 text-slate-450 text-[10px] font-extrabold uppercase tracking-wider">
                    <th className="py-4 px-6">Hình ảnh</th>
                    <th className="py-4 px-6">Tên sản phẩm</th>
                    <th className="py-4 px-6">Phân loại</th>
                    <th className="py-4 px-6">Giá cả</th>
                    <th className="py-4 px-6">Tài nguyên</th>
                    <th className="py-4 px-6 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-4 px-6">
                        <div className="h-12 w-20 bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex-shrink-0">
                          <img
                            src={product.image_url || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80'}
                            alt={product.title}
                            className="object-cover h-full w-full"
                          />
                        </div>
                      </td>
                      <td className="py-4 px-6 max-w-xs">
                        <div className="font-bold text-white truncate">{product.title}</div>
                        <div className="text-xs text-slate-450 line-clamp-1 mt-0.5">{product.description}</div>
                      </td>
                      <td className="py-4 px-6">
                        {product.type === 'free' ? (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            Free
                          </span>
                        ) : (
                          <span className="bg-violet-600/10 text-violet-400 border border-violet-600/20 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            Paid
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-semibold">
                        {product.type === 'free' ? '0 ₫' : formatPrice(product.price)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col space-y-1 text-xs">
                          {product.type === 'free' && (
                            <a
                              href={product.download_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-white flex items-center space-x-1.5 truncate max-w-[150px]"
                              title={product.download_url}
                            >
                              <FileArchive className="h-3 w-3 flex-shrink-0 text-amber-500" />
                              <span className="truncate">File Zip</span>
                            </a>
                          )}
                          {product.demo_url && (
                            <a
                              href={product.demo_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-400 hover:text-white flex items-center space-x-1.5 truncate max-w-[150px]"
                              title={product.demo_url}
                            >
                              <Globe className="h-3 w-3 flex-shrink-0 text-sky-500" />
                              <span className="truncate">Demo live</span>
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-750"
                            title="Chỉnh sửa sản phẩm"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 bg-rose-950/40 text-rose-455 hover:bg-rose-900/60 hover:text-rose-200 rounded-lg transition-colors border border-rose-900/40"
                            title="Xóa sản phẩm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal header */}
            <div className="flex justify-between items-start mb-6 flex-shrink-0">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {editingProduct ? 'Chỉnh Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">Cung cấp đầy đủ thông tin để hiển thị ngoài Landing Page</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white bg-slate-850 p-1.5 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-2xl flex items-start space-x-2.5 mb-6 text-xs flex-shrink-0">
                <AlertCircle className="h-4.5 w-4.5 mt-0.5 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Modal Form scrollable body */}
            <form onSubmit={handleSaveProduct} className="space-y-4 overflow-y-auto flex-grow pr-1.5">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-450 uppercase mb-1.5">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Landing Page SaaS"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Mô tả sản phẩm</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả chi tiết các thành phần, cấu trúc giao diện..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm resize-none"
                />
              </div>

              {/* Grid 2 columns for image & type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Image URL */}
                <div>
                  <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Link ảnh preview (URL)</label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://unsplash.com/..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                  />
                </div>

                {/* Product Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Phân loại sản phẩm</label>
                  <select
                    value={productType}
                    onChange={(e) => setProductType(e.target.value as 'free' | 'paid')}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 text-sm"
                  >
                    <option value="free">Miễn Phí (Free)</option>
                    <option value="paid">Trả Phí (Paid)</option>
                  </select>
                </div>
              </div>

              {/* Conditional Inputs based on Type */}
              {productType === 'free' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Link tải File ZIP (Download URL) *</label>
                  <input
                    type="url"
                    required={productType === 'free'}
                    value={downloadUrl}
                    onChange={(e) => setDownloadUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/... hoặc github zip link"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Giá tiền (VND) *</label>
                  <input
                    type="number"
                    min={0}
                    required={productType === 'paid'}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    placeholder="Ví dụ: 150000"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                  />
                </div>
              )}

              {/* Demo URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Link xem thử trực tiếp (Demo Live URL - Không bắt buộc)</label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://your-demo-live.com"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                />
              </div>

              {/* Features Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-455 uppercase mb-1.5">Công nghệ sử dụng (Các thẻ cách nhau bằng dấu phẩy)</label>
                <input
                  type="text"
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                  placeholder="Ví dụ: Next.js, Tailwind v4, React, Clean Code"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:border-violet-500 text-slate-200 placeholder-slate-650 text-sm"
                />
              </div>

              {/* Form buttons */}
              <div className="flex space-x-3 pt-4 border-t border-slate-850 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-800 text-slate-350 hover:bg-slate-750 hover:text-white py-3 rounded-xl font-semibold text-sm transition-all border border-slate-750"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
                >
                  {formLoading ? 'Đang lưu...' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
