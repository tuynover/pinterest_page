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
  AlertCircle, 
  Globe, 
  FileArchive, 
  Info,
  PlusCircle,
  X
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
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Basic Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [productType, setProductType] = useState<'free' | 'paid'>('free');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [demoUrl, setDemoUrl] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');

  // Structured Article content sections (blocks)
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
    } catch (err: any) {
      setAuthError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setProducts([]);
  };

  // Block management
  const handleAddBlock = () => {
    setContentBlocks([...contentBlocks, { title: '', image_url: '', content: '' }]);
  };

  const handleRemoveBlock = (index: number) => {
    setContentBlocks(contentBlocks.filter((_, i) => i !== index));
  };

  const handleBlockChange = (index: number, field: keyof ContentBlock, value: string) => {
    const updated = [...contentBlocks];
    updated[index] = { ...updated[index], [field]: value };
    setContentBlocks(updated);
  };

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
    setContentBlocks([]);
    setFormError('');
    setIsModalOpen(true);
  };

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
    setContentBlocks(product.content_blocks || []);
    setFormError('');
    setIsModalOpen(true);
  };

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

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    if (!title.trim()) {
      setFormError('Tiêu đề sản phẩm không được để trống.');
      setFormLoading(false);
      return;
    }

    // Validate blocks
    for (let i = 0; i < contentBlocks.length; i++) {
      if (!contentBlocks[i].title.trim() || !contentBlocks[i].content.trim()) {
        setFormError(`Phần số ${i + 1} của bài viết phải điền đầy đủ tiêu đề và nội dung.`);
        setFormLoading(false);
        return;
      }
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
      features,
      content_blocks: contentBlocks
    };

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', editingProduct.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productPayload]);

        if (error) throw error;
      }
      await fetchProducts();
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

  if (isAuthenticated === null) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-800 flex items-center justify-center font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-650"></div>
      </div>
    );
  }

  // --- LOGIN VIEW ---
  if (!isAuthenticated) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-800 flex flex-col justify-center items-center px-4 py-12 relative font-sans">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-indigo-50/70 via-slate-50/20 to-transparent pointer-events-none" />

        <div className="mb-6 flex items-center space-x-2">
          <Link href="/" className="flex items-center space-x-2 text-slate-550 hover:text-slate-900 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-xs font-semibold">Quay lại Trang chủ</span>
          </Link>
        </div>

        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-indigo-600" />
          
          <div className="text-center mb-6">
            <div className="inline-flex bg-indigo-50 p-3 rounded-2xl mb-3 text-indigo-600">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Quản Trị Hệ Thống</h2>
            <p className="text-xs text-slate-450 mt-0.5">Đăng nhập bằng tài khoản Supabase Auth của bạn</p>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl flex items-start space-x-2 mb-4 text-xs">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-1.5">Email Admin</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tuynover.com"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-800 placeholder-slate-400 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-505 uppercase tracking-wider mb-1.5">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-800 placeholder-slate-400 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 text-xs mt-2 shadow-sm shadow-indigo-600/10"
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
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2">
              <img src="/logo.png" alt="Tuynover Studio Logo" className="h-7 w-7 object-contain rounded-md" />
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                Tuynover Studio <span className="text-indigo-650 font-normal text-xs">Admin</span>
              </span>
            </Link>
            <Link href="/" className="text-xs font-bold text-slate-505 hover:text-slate-900 flex items-center space-x-1 transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Xem trang ngoài</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-1.5 text-xs font-bold text-slate-655 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/60 px-3.5 py-1.5 rounded-lg border border-slate-200 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title area */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Quản Lý Danh Sách Giao Diện</h1>
            <p className="text-xs text-slate-505 mt-0.5">Cập nhật link tải zip, bài viết và giá bán tại đây</p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-md shadow-indigo-600/10"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm sản phẩm mới</span>
          </button>
        </div>

        {/* Info panel */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl mb-6 flex items-start space-x-3 text-xs text-slate-500 leading-relaxed shadow-sm">
          <Info className="h-4.5 w-4.5 text-indigo-650 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800">Hướng dẫn sử dụng bài viết:</span> Bạn có thể cấu hình chi tiết bài viết (Ví dụ: Tiêu đề phụ, Link ảnh, Mô tả). Nút tải Zip (Free) và Mua (Paid) sẽ tự động hiển thị ở đầu và ở cuối bài viết trong trang chi tiết để tăng thời gian ở lại trang của khách hàng.
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-indigo-600 mb-2"></div>
              <p className="text-slate-404 text-xs">Đang tải danh sách...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <PlusCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-800 font-bold">Chưa có sản phẩm nào</p>
              <p className="text-xs text-slate-450 mt-1">Bấm nút "Thêm sản phẩm mới" ở trên để bắt đầu.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] font-extrabold uppercase tracking-wider">
                    <th className="py-3 px-6">Hình ảnh</th>
                    <th className="py-3 px-6">Tên sản phẩm</th>
                    <th className="py-3 px-6">Phân loại</th>
                    <th className="py-3 px-6">Giá cả</th>
                    <th className="py-3 px-6">Bài viết</th>
                    <th className="py-3 px-6 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-650">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="h-10 w-16 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0">
                          <img
                            src={product.image_url || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80'}
                            alt={product.title}
                            className="object-cover h-full w-full"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-6 max-w-xs">
                        <div className="font-bold text-slate-900 truncate">{product.title}</div>
                        <div className="text-[10px] text-slate-450 line-clamp-1 mt-0.5">{product.description}</div>
                      </td>
                      <td className="py-3.5 px-6">
                        {product.type === 'free' ? (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-150 text-[10px] font-bold px-2 py-0.5 rounded">
                            Free
                          </span>
                        ) : (
                          <span className="bg-indigo-50 text-indigo-755 border border-indigo-150 text-[10px] font-bold px-2 py-0.5 rounded">
                            Premium
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 font-bold text-slate-800">
                        {product.type === 'free' ? '0 ₫' : formatPrice(product.price)}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {product.content_blocks ? product.content_blocks.length : 0} phần ảnh+chữ
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-1.5 bg-white text-slate-600 hover:text-slate-900 rounded-lg transition-colors border border-slate-200"
                            title="Sửa"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-rose-200/50"
                            title="Xóa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 overflow-hidden max-h-[95vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal header */}
            <div className="flex justify-between items-start mb-4 flex-shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingProduct ? 'Chỉnh Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
                </h3>
                <p className="text-[10px] text-slate-450 mt-0.5">Soạn thảo giao diện và nội dung chi tiết bài viết</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-655 bg-slate-100 p-1 rounded-full transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl flex items-start space-x-2 mb-4 text-[10px] flex-shrink-0">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-3.5 overflow-y-auto flex-grow pr-1">
              {/* Title */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Giao diện Landing Page SaaS"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mô tả ngắn</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Giới thiệu nhanh hiển thị ngoài trang chủ..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-655 text-slate-800 placeholder-slate-400 text-xs resize-none"
                />
              </div>

              {/* Grid 2 columns for image & type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Image URL */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Ảnh đại diện chính (URL)</label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                  />
                </div>

                {/* Product Type */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phân loại</label>
                  <select
                    value={productType}
                    onChange={(e) => setProductType(e.target.value as 'free' | 'paid')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 text-xs"
                  >
                    <option value="free">Miễn Phí (Free)</option>
                    <option value="paid">Có Phí (Premium)</option>
                  </select>
                </div>
              </div>

              {/* Conditional Inputs based on Type */}
              {productType === 'free' ? (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Link tải File ZIP *</label>
                  <input
                    type="url"
                    required={productType === 'free'}
                    value={downloadUrl}
                    onChange={(e) => setDownloadUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Giá bán (VND) *</label>
                  <input
                    type="number"
                    min={0}
                    required={productType === 'paid'}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    placeholder="Ví dụ: 150000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                  />
                </div>
              )}

              {/* Demo URL */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Link xem thử trực tiếp (Demo Live URL)</label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://demo-live.com"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                />
              </div>

              {/* Features Tags */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Thẻ công nghệ (Cách nhau bằng dấu phẩy)</label>
                <input
                  type="text"
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                  placeholder="Ví dụ: Next.js, Tailwind v4, React"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-650 text-slate-800 placeholder-slate-400 text-xs"
                />
              </div>

              {/* CONTENT BLOCKS (Soạn thảo bài viết) */}
              <div className="border-t border-slate-200 pt-4 mt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-extrabold text-slate-800 uppercase">Bài viết chi tiết ({contentBlocks.length} phần ảnh+chữ)</label>
                  <button
                    type="button"
                    onClick={handleAddBlock}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-0.5 bg-indigo-50 px-2 py-1 rounded-lg"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Thêm phần nội dung</span>
                  </button>
                </div>

                {contentBlocks.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic bg-slate-50 p-3 rounded-xl text-center border border-dashed border-slate-200">
                    Chưa có phần mô tả chi tiết nào. Bấm nút phía trên để bắt đầu thêm nội dung.
                  </p>
                ) : (
                  <div className="space-y-3.5 max-h-[220px] overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200/60">
                    {contentBlocks.map((block, index) => (
                      <div key={index} className="bg-white border border-slate-200 p-3 rounded-xl shadow-xs relative space-y-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveBlock(index)}
                          className="absolute top-2 right-2 text-rose-500 hover:text-rose-700 bg-rose-50 p-1 rounded-lg border border-rose-100"
                          title="Xóa phần này"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>

                        <div className="pr-6">
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tiêu đề phần {index + 1} *</label>
                          <input
                            type="text"
                            required
                            value={block.title}
                            onChange={(e) => handleBlockChange(index, 'title', e.target.value)}
                            placeholder="Ví dụ: 1. Trang chủ (Homepage)"
                            className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-600 text-slate-800 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Link ảnh minh họa phần {index + 1}</label>
                          <input
                            type="text"
                            value={block.image_url}
                            onChange={(e) => handleBlockChange(index, 'image_url', e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-600 text-slate-800 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Nội dung mô tả phần {index + 1} *</label>
                          <textarea
                            required
                            value={block.content}
                            onChange={(e) => handleBlockChange(index, 'content', e.target.value)}
                            placeholder="Nhập nội dung giới thiệu phần giao diện này..."
                            rows={2}
                            className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-600 text-slate-800 text-xs resize-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form buttons */}
              <div className="flex space-x-3 pt-3.5 border-t border-slate-150 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-white text-slate-600 hover:bg-slate-55/70 py-2.5 rounded-xl font-bold text-xs transition-all border border-slate-200"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-xs transition-all disabled:opacity-50"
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
