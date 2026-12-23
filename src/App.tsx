import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Maximize2,
  Menu,
  X,
} from 'lucide-react';
import { CadBlueprint } from './components/CadBlueprint';
import { ImageLightbox } from './components/ImageLightbox';
import { PhysicsLab } from './components/PhysicsLab';
import {
  CAD_V3_SPECS,
  MACHINE_PARTS,
  OPERATING_STAGES,
  PROJECT_ASSETS,
  TEAM_MEMBERS,
  USAGE_STEPS,
} from './data/projectData';

type HeroPreviewTab = 'poster' | 'fabrication' | 'cad';

interface LightboxPayload {
  src: string;
  alt: string;
  caption: string;
}

const NAV_LINKS = [
  { href: '#y-tuong', label: 'Ý tưởng' },
  { href: '#cau-tao', label: 'Cấu tạo' },
  { href: '#nguyen-li', label: 'Nguyên lí' },
  { href: '#mo-phong', label: 'Mô phỏng' },
  { href: '#su-dung', label: 'Hướng dẫn' },
];

export default function App() {
  const [heroTab, setHeroTab] = useState<HeroPreviewTab>('poster');
  const [selectedPartId, setSelectedPartId] = useState<number | null>(3);
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [posterError, setPosterError] = useState<boolean>(false);
  const [fabricationError, setFabricationError] = useState<boolean>(false);

  const activePart =
    MACHINE_PARTS.find((part) => part.id === selectedPartId) ?? null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones (wordmark — 5 nav links — 1 primary action) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#"
            className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Máy Vắt Dây Kéo
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Điều hướng chính"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#mo-phong"
              className="hidden sm:inline-flex items-center justify-center min-h-[38px] px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Chạy mô phỏng
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
            aria-label="Menu di động"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-2 text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-slate-50 rounded-md"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#mo-phong"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center min-h-[42px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold"
            >
              Chạy mô phỏng
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="blueprint-grid border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Editorial Headline */}
              <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                <p className="text-xs sm:text-sm font-semibold text-blue-700">
                  Dự án STEM Lớp 10A1
                  <span aria-hidden="true" className="mx-2 text-slate-400">
                    ·
                  </span>
                  <span className="text-emerald-700">Giải pháp xanh không dùng điện</span>
                </p>

                <h1
                  className="text-slate-900 font-extrabold tracking-tight leading-[1.12] max-w-2xl"
                  style={{
                    fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)',
                    textWrap: 'balance',
                  }}
                >
                  Máy vắt quần áo bằng dây kéo
                </h1>

                <p className="text-lg sm:text-xl font-semibold text-slate-800 max-w-xl">
                  Không dùng điện – Giải pháp hỗ trợ người dân vùng cao
                </p>

                <p className="text-base text-slate-600 leading-relaxed max-w-[62ch]">
                  Thiết bị cơ học ứng dụng truyền động dây kéo, quán tính và lực ly tâm giúp vắt kiệt
                  nước quần áo nhanh chóng hoàn toàn bằng sức người với chi phí chế tạo thấp. Nhỏ
                  gọn, hiệu quả và bền bỉ.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#mo-phong"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Chạy mô phỏng lực ly tâm</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                  <a
                    href="#cau-tao"
                    className="inline-flex items-center justify-center min-h-[46px] px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Xem thông số CAD V3
                  </a>
                </div>
              </div>

              {/* Right Column: Interactive Showcase Frame (Poster / Real Fabrication / CAD SVG) */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                    <div
                      className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                      role="tablist"
                      aria-label="Chọn hình ảnh minh họa"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroTab === 'poster'}
                        onClick={() => setHeroTab('poster')}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          heroTab === 'poster'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Poster dự án
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroTab === 'fabrication'}
                        onClick={() => setHeroTab('fabrication')}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          heroTab === 'fabrication'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Chế tạo thực tế
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroTab === 'cad'}
                        onClick={() => setHeroTab('cad')}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          heroTab === 'cad'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Sơ đồ CAD
                      </button>
                    </div>

                    {heroTab !== 'cad' && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox(
                            heroTab === 'poster'
                              ? {
                                  src: PROJECT_ASSETS.poster,
                                  alt: 'Poster tổng hợp dự án STEM máy vắt quần áo bằng dây kéo',
                                  caption: 'Poster dự án STEM – Máy vắt quần áo bằng dây kéo (Lớp 10A1)',
                                }
                              : {
                                  src: PROJECT_ASSETS.fabrication,
                                  alt: 'Quá trình hàn lắp trục đứng và thanh giằng trên lồng vắt màu đỏ',
                                  caption: 'Gia công thực tế: Lắp trục thép và thanh ngang trên lồng quay đỏ',
                                }
                          )
                        }
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                        aria-label="Phóng to hình ảnh"
                        title="Phóng to"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="relative flex-1 min-h-[290px] rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                    {heroTab === 'poster' &&
                      (!posterError ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              src: PROJECT_ASSETS.poster,
                              alt: 'Poster tổng hợp dự án STEM máy vắt quần áo bằng dây kéo',
                              caption: 'Poster dự án STEM – Máy vắt quần áo bằng dây kéo (Lớp 10A1)',
                            })
                          }
                          className="w-full h-full cursor-zoom-in block"
                        >
                          <img
                            src={PROJECT_ASSETS.poster}
                            alt="Poster tổng hợp dự án STEM máy vắt quần áo bằng dây kéo"
                            referrerPolicy="no-referrer"
                            onError={() => setPosterError(true)}
                            className="w-full h-[360px] object-cover object-top"
                          />
                        </button>
                      ) : (
                        <CadBlueprint selectedPartId={null} showCallouts={false} />
                      ))}

                    {heroTab === 'fabrication' &&
                      (!fabricationError ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              src: PROJECT_ASSETS.fabrication,
                              alt: 'Quá trình hàn lắp trục đứng và thanh giằng trên lồng vắt màu đỏ',
                              caption: 'Gia công thực tế: Lắp trục thép và thanh ngang trên lồng quay đỏ',
                            })
                          }
                          className="w-full h-full cursor-zoom-in block"
                        >
                          <img
                            src={PROJECT_ASSETS.fabrication}
                            alt="Quá trình hàn lắp trục đứng và thanh giằng trên lồng vắt màu đỏ"
                            referrerPolicy="no-referrer"
                            onError={() => setFabricationError(true)}
                            className="w-full h-[360px] object-cover object-center"
                          />
                        </button>
                      ) : (
                        <CadBlueprint selectedPartId={null} showCallouts={false} />
                      ))}

                    {heroTab === 'cad' && (
                      <div className="w-full h-[360px] p-2 flex items-center justify-center bg-slate-50">
                        <CadBlueprint selectedPartId={null} showCallouts={false} />
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 mt-3">
                    {heroTab === 'poster' &&
                      'Poster tổng quan mô hình hoàn thiện và số liệu thử nghiệm. Nhấn vào ảnh để xem kích thước đầy đủ.'}
                    {heroTab === 'fabrication' &&
                      'Ảnh thực tế công đoạn lắp thanh thép ngang, trục đứng và ổ bi vào thùng vắt đỏ.'}
                    {heroTab === 'cad' &&
                      'Bản vẽ mô phỏng kết cấu khung thép hộp 25 × 25 mm và lồng quay Ø220 mm.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Full-width 4-column specification strip below hero split */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Tốc độ quay tối đa</div>
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-blue-700 mt-1">
                  900 vòng/phút
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Gia tốc ly tâm đạt</div>
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-red-700 mt-1">
                  ~100 g
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Điện năng tiêu thụ</div>
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-emerald-700 mt-1">
                  0 W
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Đường kính lồng quay</div>
                <div className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-slate-900 mt-1">
                  Ø220 mm
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ý tưởng, Mục tiêu & Chế tạo thực tế */}
        <section id="y-tuong" className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-8">
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-2">Khởi nguồn sáng tạo</p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Ý tưởng & Mục tiêu dự án
                  </h2>
                </div>

                <div className="space-y-6 divide-y divide-slate-200">
                  <div className="pb-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Ý tưởng liên môn STEM</h3>
                    <p className="text-slate-600 leading-relaxed">
                      Kết hợp kiến thức <strong className="text-slate-900">Vật lí, Công nghệ, Toán học và Tin học</strong> để
                      thiết kế và chế tạo một thiết bị gia dụng hữu ích, vận hành hoàn toàn bằng sức
                      người mà không cần đến nguồn điện lưới.
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-3">
                      Vật lí (Ly tâm & Quán tính) · Công nghệ (Gia công cơ khí) · Toán & Tin (Thiết kế CAD V3)
                    </p>
                  </div>

                  <div className="pt-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Mục tiêu vì cộng đồng</h3>
                    <p className="text-slate-600 leading-relaxed">
                      Giúp <strong className="text-slate-900">người dân vùng cao</strong> (những nơi điều
                      kiện điện sinh hoạt còn hạn chế hoặc mùa đông nồm ẩm kéo dài) vắt kiệt nước
                      quần áo nhanh chóng, tiết kiệm sức lao động, chi phí thấp và dễ sử dụng.
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-700">
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                        <span>Rút ngắn thời gian phơi khô quần áo trong điều kiện ẩm lạnh.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                        <span>Giảm vắt tay thủ công, bảo vệ da tay vào mùa đông giá rét.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Real fabrication photo alongside */}
              <div className="lg:col-span-6">
                <figure className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: PROJECT_ASSETS.fabrication,
                        alt: 'Thợ cơ khí và nhóm dự án lắp đặt thanh ngang và trục thép cho lồng quay màu đỏ',
                        caption:
                          'Ảnh hậu trường chế tạo: Hàn định vị thanh thép ngang, trục đứng và ổ bi đồng tâm cho lồng quay màu đỏ.',
                      })
                    }
                    className="w-full block relative group cursor-zoom-in text-left"
                  >
                    <img
                      src={PROJECT_ASSETS.fabrication}
                      alt="Thợ cơ khí và nhóm dự án lắp đặt thanh ngang và trục thép cho lồng quay màu đỏ"
                      referrerPolicy="no-referrer"
                      className="w-full h-[380px] sm:h-[420px] object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/80 text-white text-xs font-medium">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Phóng to</span>
                    </span>
                  </button>
                  <figcaption className="px-5 py-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200">
                    Công đoạn gia công thực tế: Căn chỉnh trục thép đứng xuyên qua thanh ngang trên
                    miệng lồng nhựa đỏ đã đục lỗ thoát nước; bên cạnh là thanh thép hộp gắn ổ bi và
                    bộ khung thép hàn sẵn.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* Cấu tạo chính (8 bộ phận) & Thông số CAD V3 */}
        <section id="cau-tao" className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-blue-700 mb-2">Kỹ thuật cơ khí</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Cấu tạo chính (8 bộ phận) & Thông số CAD V3
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Chọn từng bộ phận trong danh sách hoặc trên bản vẽ để xem vị trí và vai trò cơ học.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Interactive CAD V3 Blueprint (6 cols) */}
              <div className="lg:col-span-6 space-y-5">
                <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-700">
                      Sơ đồ lắp ráp tương tác CAD V3
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPartId(null)}
                      className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Hiện tất cả
                    </button>
                  </div>
                  <div className="aspect-[9/7] w-full">
                    <CadBlueprint
                      selectedPartId={selectedPartId}
                      onSelectPart={(id) =>
                        setSelectedPartId((prev) => (prev === id ? null : id))
                      }
                    />
                  </div>
                  {activePart ? (
                    <div className="mt-4 pt-4 border-t border-slate-200">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {activePart.id}. {activePart.name}
                        </h3>
                        <span className="text-xs font-mono text-slate-500">
                          {activePart.spec}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {activePart.detail}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500">
                      Đang hiển thị toàn bộ 8 bộ phận. Nhấn vào số thứ tự trên sơ đồ hoặc danh sách bên
                      cạnh để làm nổi bật từng chi tiết.
                    </p>
                  )}
                </div>

                {/* Thông số mô hình CAD V3 */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                    <h3 className="text-sm font-bold text-slate-900">Thông số mô hình CAD V3</h3>
                  </div>
                  <dl className="divide-y divide-slate-200">
                    {CAD_V3_SPECS.map((spec) => (
                      <div
                        key={spec.label}
                        className="px-5 py-3.5 flex items-baseline justify-between gap-4"
                      >
                        <dt className="text-sm text-slate-600">{spec.label}</dt>
                        <dd className="text-right">
                          <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 block">
                            {spec.value}
                          </span>
                          <span className="text-xs text-slate-500">{spec.note}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="px-5 py-3.5 bg-slate-900 text-slate-100 text-xs leading-relaxed">
                    <span className="font-semibold text-amber-300">Tỉ lệ cơ học tối ưu:</span> Bán
                    kính lồng <code className="font-mono">R = 0,11 m</code> gấp 10 lần bán kính trục
                    quấn dây <code className="font-mono">r = 0,011 m</code>, giúp chuyển lực kéo tay
                    vừa phải thành tốc độ góc cao cho thành lồng.
                  </div>
                </div>
              </div>

              {/* Clickable 8-part list (6 cols) */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-sm font-bold text-slate-900">Danh mục 8 bộ phận chính</h3>
                </div>
                <div className="divide-y divide-slate-200">
                  {MACHINE_PARTS.map((part) => {
                    const isSelected = selectedPartId === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() =>
                          setSelectedPartId((prev) => (prev === part.id ? null : part.id))
                        }
                        className={`w-full px-5 py-3.5 text-left flex items-start gap-4 transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 border transition-colors"
                          style={{
                            backgroundColor: isSelected ? part.accentColor : '#ffffff',
                            borderColor: part.accentColor,
                            color: isSelected ? '#ffffff' : part.accentColor,
                          }}
                        >
                          {part.id}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-slate-900">{part.name}</div>
                          <div className="text-xs text-slate-600 mt-0.5">{part.shortRole}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Nguyên lí hoạt động (3 giai đoạn) */}
        <section id="nguyen-li" className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-blue-700 mb-2">Cơ sở Vật lí</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Nguyên lí hoạt động qua 3 giai đoạn
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {OPERATING_STAGES.map((stage, idx) => (
                <article
                  key={stage.step}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-blue-700 mb-3">
                      0{idx + 1}. {stage.step}
                    </p>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{stage.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{stage.summary}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <div className="font-mono text-lg font-semibold text-slate-900">
                      {stage.formula}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{stage.formulaCaption}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Phòng thí nghiệm mô phỏng lực ly tâm */}
        <section id="mo-phong" className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <p className="text-xs font-semibold text-blue-700 mb-2">Phòng thí nghiệm ảo STEM</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Kết quả tính toán & Mô phỏng trực quan
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Điều chỉnh tốc độ quay, kích thước lồng hoặc nhấn{' '}
                <strong className="text-slate-900">Giật dây kéo</strong> để quan sát quán tính quay
                và sự thay đổi của gia tốc ly tâm theo thời gian thực.
              </p>
            </div>

            <PhysicsLab />
          </div>
        </section>

        {/* Quy trình sử dụng & Lưu ý an toàn */}
        <section id="su-dung" className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-blue-700 mb-2">Dễ dàng thao tác</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Quy trình sử dụng (4 bước)
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
              {USAGE_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-6"
                >
                  <div className="font-mono text-sm font-semibold text-blue-700 mb-3">
                    {step.number}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>

            {/* An toàn & Hướng phát triển */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-start gap-3 mb-5">
                <AlertTriangle className="w-5 h-5 text-red-700 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Lưu ý an toàn & Hướng phát triển
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Cảnh báo vận hành và định hướng hoàn thiện mô hình trong thực tế
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-5 text-sm text-slate-800">
                <div className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                  <span>Tuyệt đối không đưa tay vào lồng khi máy đang quay tốc độ cao.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  <span>Trang bị đầy đủ vỏ che bảo vệ và thùng gom nước chống văng bắn.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                  <span>Hướng phát triển: Tiếp tục tối ưu thiết kế gọn nhẹ hơn để ứng dụng rộng rãi.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-3">
            <p className="text-emerald-300 text-sm font-semibold">
              “Cùng STEM kiến tạo giải pháp xanh vì cộng đồng!”
            </p>
            <h4 className="text-white text-base font-bold">
              Nhóm thực hiện – Lớp 10A1
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed">
              {TEAM_MEMBERS.join(' · ')}
            </p>
          </div>

          <div className="text-xs text-slate-400 space-y-2 md:text-right">
            <div className="flex flex-wrap gap-5 md:justify-end">
              {NAV_LINKS.map((link) => (
                <a
                  key={`ft-${link.href}`}
                  href={link.href}
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <p>Dự án STEM: Máy vắt quần áo bằng dây kéo (Mô hình CAD V3)</p>
          </div>
        </div>
      </footer>

      {/* Image Lightbox Modal */}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
