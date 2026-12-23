import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Pause, Play, RotateCcw, Square, Zap } from 'lucide-react';
import {
  BENCHMARK_ROWS,
  CAD_V3_DEFAULTS,
  computePhysics,
  formatVnNumber,
} from '../data/projectData';

type ViewMode = 'top' | 'side';
type SimMode = 'steady' | 'inertia';

interface DropletState {
  theta: number;
  dist: number;
  speedScale: number;
}

const DROPLET_COUNT = 20;

export function PhysicsLab() {
  const [viewMode, setViewMode] = useState<ViewMode>('top');
  const [rpm, setRpm] = useState<number>(600);
  const [drumRadiusM, setDrumRadiusM] = useState<number>(CAD_V3_DEFAULTS.drumRadiusM);
  const [spoolRadiusMm, setSpoolRadiusMm] = useState<number>(
    Math.round(CAD_V3_DEFAULTS.spoolRadiusM * 1000)
  );
  const [simMode, setSimMode] = useState<SimMode>('steady');
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Refs cho vòng lặp 60fps tránh re-render React mỗi frame
  const rpmRef = useRef<number>(rpm);
  const simModeRef = useRef<SimMode>(simMode);
  const pausedRef = useRef<boolean>(isPaused);
  const drumRadiusRef = useRef<number>(drumRadiusM);
  const angleRef = useRef<number>(0);
  const cordPullProgressRef = useRef<number>(0);
  const lastUiSyncRef = useRef<number>(0);

  // SVG element refs (Top view)
  const drumGroupRef = useRef<SVGGElement | null>(null);
  const dropletElsRef = useRef<(SVGCircleElement | null)[]>([]);
  const dropletsStateRef = useRef<DropletState[]>(
    Array.from({ length: DROPLET_COUNT }, (_, i) => ({
      theta: (i / DROPLET_COUNT) * Math.PI * 2,
      dist: 82 + (i % 4) * 11,
      speedScale: 0.85 + (i % 3) * 0.16,
    }))
  );

  // SVG element refs (Side view)
  const sideSpinnerRef = useRef<SVGGElement | null>(null);
  const sideCordLineRef = useRef<SVGLineElement | null>(null);
  const sideCordHandleRef = useRef<SVGRectElement | null>(null);
  const sideSprayElsRef = useRef<(SVGCircleElement | null)[]>([]);
  const sideSprayProgressRef = useRef<number[]>(
    Array.from({ length: 12 }, (_, i) => i / 12)
  );

  useEffect(() => {
    rpmRef.current = rpm;
  }, [rpm]);

  useEffect(() => {
    simModeRef.current = simMode;
  }, [simMode]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    drumRadiusRef.current = drumRadiusM;
  }, [drumRadiusM]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let activeRpm = rpmRef.current;

      if (!pausedRef.current) {
        // Khi giật dây kéo (quán tính), tốc độ giảm dần theo lực cản/ma sát ổ bi
        if (simModeRef.current === 'inertia' && activeRpm > 0) {
          // Giảm nhanh hơn một chút ở tốc độ cao do lực cản không khí
          const drag = 55 + (activeRpm / 900) * 65;
          activeRpm = Math.max(0, activeRpm - drag * dt);
          rpmRef.current = activeRpm;
          if (now - lastUiSyncRef.current > 60 || activeRpm === 0) {
            setRpm(Math.round(activeRpm));
            lastUiSyncRef.current = now;
            if (activeRpm === 0) {
              setSimMode('steady');
            }
          }
        }

        // Hiệu ứng dây kéo giật ra rồi thu lại
        if (cordPullProgressRef.current > 0) {
          cordPullProgressRef.current = Math.max(0, cordPullProgressRef.current - dt * 1.8);
        }

        const motionScale = prefersReducedMotion ? 0.15 : 1;
        const visualDegPerSec = (activeRpm / 900) * 1250 * motionScale;
        angleRef.current = (angleRef.current + visualDegPerSec * dt) % 360;
      }

      const intensity = Math.min(1, activeRpm / 900);
      const rDrumPx = 62 + ((drumRadiusRef.current - 0.08) / 0.08) * 32; // 62px -> 94px

      // Cập nhật Top View SVG
      if (drumGroupRef.current) {
        drumGroupRef.current.setAttribute(
          'transform',
          `rotate(${angleRef.current.toFixed(1)} 160 160)`
        );
      }

      dropletsStateRef.current.forEach((drop, idx) => {
        const el = dropletElsRef.current[idx];
        if (!el) return;
        if (activeRpm < 45) {
          el.setAttribute('opacity', '0');
          return;
        }
        if (!pausedRef.current && !prefersReducedMotion) {
          drop.dist += (65 + intensity * 155) * drop.speedScale * dt;
          drop.theta += (0.5 + intensity * 1.35) * dt;
          if (drop.dist > 124) {
            drop.dist = rDrumPx + 2;
          }
        } else if (drop.dist < rDrumPx + 2) {
          drop.dist = rDrumPx + 8;
        }
        const x = 160 + Math.cos(drop.theta) * drop.dist;
        const y = 160 + Math.sin(drop.theta) * drop.dist;
        el.setAttribute('cx', x.toFixed(1));
        el.setAttribute('cy', y.toFixed(1));
        el.setAttribute('r', (2.2 + intensity * 1.6).toFixed(1));
        el.setAttribute('opacity', Math.min(0.95, 0.25 + intensity * 0.75).toFixed(2));
      });

      // Cập nhật Side View SVG
      if (sideSpinnerRef.current) {
        const offset = ((angleRef.current % 36) / 36) * 16 - 8;
        sideSpinnerRef.current.setAttribute('transform', `translate(${offset.toFixed(1)} 0)`);
        sideSpinnerRef.current.setAttribute(
          'opacity',
          activeRpm < 20 ? '0.45' : (0.5 + intensity * 0.4).toFixed(2)
        );
      }

      const cordExtend = cordPullProgressRef.current * 52;
      if (sideCordLineRef.current) {
        sideCordLineRef.current.setAttribute('x2', (248 + cordExtend).toFixed(1));
      }
      if (sideCordHandleRef.current) {
        sideCordHandleRef.current.setAttribute('x', (246 + cordExtend).toFixed(1));
      }

      sideSprayProgressRef.current.forEach((p, idx) => {
        const el = sideSprayElsRef.current[idx];
        if (!el) return;
        if (activeRpm < 60) {
          el.setAttribute('opacity', '0');
          return;
        }
        let nextP = p;
        if (!pausedRef.current && !prefersReducedMotion) {
          nextP = (p + (0.65 + intensity * 1.45) * dt) % 1;
          sideSprayProgressRef.current[idx] = nextP;
        }
        const side = idx % 2 === 0 ? 1 : -1;
        const row = Math.floor(idx / 2) % 3;
        const baseY = 128 + row * 22;
        const reach = 12 + intensity * 26;
        const x = 160 + side * (50 + nextP * reach);
        const y = baseY - (1 - nextP) * 4 * intensity + nextP * nextP * 22;
        el.setAttribute('cx', x.toFixed(1));
        el.setAttribute('cy', y.toFixed(1));
        el.setAttribute('opacity', ((1 - nextP) * (0.4 + intensity * 0.6)).toFixed(2));
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const spoolRadiusM = spoolRadiusMm / 1000;
  const physics = useMemo(
    () => computePhysics(rpm, drumRadiusM, spoolRadiusM),
    [rpm, drumRadiusM, spoolRadiusM]
  );

  // Kích thước hiển thị lồng theo bán kính R (px)
  const drumRadiusPx = 62 + ((drumRadiusM - 0.08) / 0.08) * 32;
  const intensity = Math.min(1, rpm / 900);
  // Độ dày/độ ép quần áo ra thành lồng
  const clothesRadiusPx = drumRadiusPx - 14 + intensity * 8;
  const vectorLen = 14 + intensity * 40;

  const handlePullCord = () => {
    setIsPaused(false);
    setSimMode('inertia');
    setRpm(900);
    rpmRef.current = 900;
    cordPullProgressRef.current = 1;
  };

  const handleSetBenchmark = (targetRpm: number) => {
    setIsPaused(false);
    setSimMode('steady');
    setDrumRadiusM(CAD_V3_DEFAULTS.drumRadiusM);
    setSpoolRadiusMm(Math.round(CAD_V3_DEFAULTS.spoolRadiusM * 1000));
    setRpm(targetRpm);
    rpmRef.current = targetRpm;
  };

  const handleResetCadV3 = () => {
    setIsPaused(false);
    setSimMode('steady');
    setDrumRadiusM(CAD_V3_DEFAULTS.drumRadiusM);
    setSpoolRadiusMm(Math.round(CAD_V3_DEFAULTS.spoolRadiusM * 1000));
    setRpm(600);
    rpmRef.current = 600;
  };

  // Trạng thái chữ + màu sắc tuân thủ accessible dual-coding (không dùng màu đơn độc)
  const statusInfo = (() => {
    if (rpm <= 10) {
      return {
        label: 'Đã dừng',
        className: 'text-slate-700 bg-slate-100 border-slate-300',
        symbol: '■',
      };
    }
    if (isPaused) {
      return {
        label: 'Tạm dừng',
        className: 'text-amber-800 bg-amber-50 border-amber-300',
        symbol: '❚❚',
      };
    }
    if (simMode === 'inertia') {
      return {
        label: 'Đang quay theo quán tính',
        className: 'text-amber-900 bg-amber-50 border-amber-300',
        symbol: '↻',
      };
    }
    return {
      label: 'Đang vắt ly tâm',
      className: 'text-emerald-800 bg-emerald-50 border-emerald-300',
      symbol: '●',
    };
  })();

  // Dữ liệu đường cong Parabol aₗₜ(n) cho biểu đồ
  const chartCurve = useMemo(() => {
    const maxRpm = 1000;
    const maxAccel = computePhysics(maxRpm, 0.16, spoolRadiusM).accel; // giữ trục Y cố định để thấy rõ thay đổi khi chỉnh R
    const yCeiling = Math.max(1200, Math.ceil(maxAccel / 200) * 200);
    const left = 52;
    const right = 540;
    const top = 20;
    const bottom = 148;
    const width = right - left;
    const height = bottom - top;

    const toX = (n: number) => left + (n / maxRpm) * width;
    const toY = (a: number) => bottom - Math.min(1, a / yCeiling) * height;

    const points: string[] = [];
    for (let n = 0; n <= maxRpm; n += 25) {
      const { accel } = computePhysics(n, drumRadiusM, spoolRadiusM);
      points.push(`${toX(n).toFixed(1)},${toY(accel).toFixed(1)}`);
    }

    const currentX = toX(rpm);
    const currentY = toY(physics.accel);

    return { left, right, top, bottom, yCeiling, toX, toY, points: points.join(' '), currentX, currentY };
  }, [drumRadiusM, spoolRadiusM, rpm, physics.accel]);

  return (
    <div className="space-y-10">
      {/* Two-Zone Interactive Sandbox */}
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Zone: Interactive Stage (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex-1 flex flex-col justify-between">
            {/* Stage Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Chế độ quan sát">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'top'}
                  onClick={() => setViewMode('top')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'top'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Nhìn từ trên xuống
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'side'}
                  onClick={() => setViewMode('side')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'side'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mặt cắt ngang
                </button>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 ${statusInfo.className}`}
              >
                <span aria-hidden="true">{statusInfo.symbol}</span>
                <span>{statusInfo.label}</span>
              </span>
            </div>

            {/* Canvas Stage */}
            <div className="relative flex items-center justify-center py-4 min-h-[300px]">
              {viewMode === 'top' ? (
                <svg
                  viewBox="0 0 320 320"
                  className="w-full max-w-[320px] h-auto select-none"
                  role="img"
                  aria-label="Mô phỏng góc nhìn từ trên xuống của lồng quay ly tâm"
                >
                  <defs>
                    <marker
                      id="arrowRed"
                      markerWidth="7"
                      markerHeight="7"
                      refX="5"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 7 3.5, 0 7" fill="#dc2626" />
                    </marker>
                    <marker
                      id="arrowBlue"
                      markerWidth="7"
                      markerHeight="7"
                      refX="5"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 7 3.5, 0 7" fill="#1565c0" />
                    </marker>
                  </defs>

                  {/* Thùng gom nước bên ngoài */}
                  <circle
                    cx="160"
                    cy="160"
                    r="134"
                    fill="#f1f5f9"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                    strokeDasharray="7 4"
                  />
                  <circle cx="160" cy="160" r="126" fill="#0f172a" />

                  {/* Các giọt nước văng ra */}
                  <g>
                    {Array.from({ length: DROPLET_COUNT }).map((_, i) => (
                      <circle
                        key={`drop-${i}`}
                        ref={(el) => {
                          dropletElsRef.current[i] = el;
                        }}
                        cx="160"
                        cy="160"
                        r="3"
                        fill="#38bdf8"
                        opacity="0"
                      />
                    ))}
                  </g>

                  {/* Lồng quay màu đỏ */}
                  <g ref={drumGroupRef} transform="rotate(0 160 160)">
                    <circle
                      cx="160"
                      cy="160"
                      r={drumRadiusPx}
                      fill="#dc2626"
                      stroke="#fca5a5"
                      strokeWidth="3.5"
                    />
                    <circle cx="160" cy="160" r={drumRadiusPx - 9} fill="#991b1b" />

                    {/* Quần áo ướt ép sát thành lồng khi RPM tăng */}
                    <circle
                      cx="160"
                      cy="160"
                      r={clothesRadiusPx}
                      fill="none"
                      stroke="#bfdbfe"
                      strokeWidth={Math.max(7, 13 - intensity * 4)}
                      strokeDasharray="24 14"
                      opacity="0.9"
                    />

                    {/* Các lỗ thoát nước quanh viền */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const a = (i / 12) * Math.PI * 2;
                      const hx = 160 + Math.cos(a) * (drumRadiusPx - 4.5);
                      const hy = 160 + Math.sin(a) * (drumRadiusPx - 4.5);
                      return (
                        <circle
                          key={`hole-${i}`}
                          cx={hx}
                          cy={hy}
                          r="2.4"
                          fill="#450a0a"
                        />
                      );
                    })}

                    {/* Nan trục giữ lồng */}
                    <line
                      x1={160 - drumRadiusPx + 8}
                      y1="160"
                      x2={160 + drumRadiusPx - 8}
                      y2="160"
                      stroke="#f8fafc"
                      strokeWidth="2.5"
                      opacity="0.55"
                    />
                    <line
                      x1="160"
                      y1={160 - drumRadiusPx + 8}
                      x2="160"
                      y2={160 + drumRadiusPx - 8}
                      stroke="#f8fafc"
                      strokeWidth="2.5"
                      opacity="0.55"
                    />

                    {/* Trục đứng tại tâm */}
                    <circle cx="160" cy="160" r="12" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
                    <circle cx="160" cy="160" r="4.5" fill="#0f172a" />
                  </g>

                  {/* Vectơ trực quan hóa lực/gia tốc ly tâm (hướng ra ngoài) và vận tốc tiếp tuyến */}
                  {rpm >= 40 && (
                    <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600">
                      {/* Vận tốc tiếp tuyến v */}
                      <line
                        x1={160 + drumRadiusPx}
                        y1="160"
                        x2={160 + drumRadiusPx}
                        y2={160 - vectorLen}
                        stroke="#1565c0"
                        strokeWidth="2.5"
                        markerEnd="url(#arrowBlue)"
                      />
                      <text
                        x={160 + drumRadiusPx + 8}
                        y={160 - vectorLen + 4}
                        fill="#93c5fd"
                      >
                        v
                      </text>

                      {/* Gia tốc ly tâm hướng ra ngoài */}
                      <line
                        x1={160 + drumRadiusPx - 14}
                        y1="160"
                        x2={Math.min(308, 160 + drumRadiusPx + vectorLen * 0.72)}
                        y2="160"
                        stroke="#dc2626"
                        strokeWidth="2.5"
                        markerEnd="url(#arrowRed)"
                      />
                      <text
                        x={Math.min(290, 160 + drumRadiusPx + 10)}
                        y="175"
                        fill="#fca5a5"
                      >
                        aₗₜ
                      </text>
                    </g>
                  )}

                  {/* Chú thích kích thước bán kính R */}
                  <line
                    x1="160"
                    y1="160"
                    x2={160 - drumRadiusPx * 0.7}
                    y2={160 + drumRadiusPx * 0.7}
                    stroke="#f8fafc"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <text
                    x="114"
                    y="206"
                    fill="#f8fafc"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="10"
                    fontWeight="600"
                  >
                    R={formatVnNumber(drumRadiusM, 2)}m
                  </text>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 360 280"
                  className="w-full max-w-[380px] h-auto select-none"
                  role="img"
                  aria-label="Mô phỏng mặt cắt ngang hoạt động của máy vắt dây kéo"
                >
                  <rect x="0" y="0" width="360" height="280" fill="#0f172a" rx="12" />

                  {/* Đế máy */}
                  <polygon points="48,226 272,226 286,244 34,244" fill="#475569" stroke="#64748b" strokeWidth="1.5" />

                  {/* Thùng gom nước bên ngoài */}
                  <path
                    d="M84,104 L236,104 L222,222 L98,222 Z"
                    fill="rgba(56, 189, 248, 0.08)"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeDasharray="6 3"
                  />

                  {/* Hạt nước văng sang 2 bên */}
                  <g>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <circle
                        key={`side-drop-${i}`}
                        ref={(el) => {
                          sideSprayElsRef.current[i] = el;
                        }}
                        cx="160"
                        cy="150"
                        r="2.8"
                        fill="#38bdf8"
                        opacity="0"
                      />
                    ))}
                  </g>

                  {/* Khung thép chữ U đứng */}
                  <path
                    d="M80,232 L80,46 L240,46 L240,232"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />

                  {/* Lồng quay màu đỏ */}
                  <path
                    d="M110,112 L210,112 L198,214 L122,214 Z"
                    fill="#dc2626"
                    stroke="#fca5a5"
                    strokeWidth="2"
                  />

                  {/* Vệt chuyển động quay bên trong lồng */}
                  <g ref={sideSpinnerRef}>
                    <line x1="138" y1="118" x2="146" y2="208" stroke="#fecaca" strokeWidth="3" strokeDasharray="6 6" />
                    <line x1="160" y1="118" x2="160" y2="208" stroke="#fecaca" strokeWidth="3" strokeDasharray="6 6" />
                    <line x1="182" y1="118" x2="174" y2="208" stroke="#fecaca" strokeWidth="3" strokeDasharray="6 6" />
                  </g>

                  {/* Trục đứng & cuộn dây r */}
                  <line x1="160" y1="30" x2="160" y2="210" stroke="#e2e8f0" strokeWidth="5" />
                  <rect x="148" y="42" width="24" height="10" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="150" y="64" width="20" height="18" rx="2" fill="#64748b" />

                  {/* Dây kéo động */}
                  <line
                    ref={sideCordLineRef}
                    x1="170"
                    y1="73"
                    x2="248"
                    y2="73"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                  />
                  <rect
                    ref={sideCordHandleRef}
                    x="246"
                    y="65"
                    width="16"
                    height="16"
                    rx="4"
                    fill="#f59e0b"
                    stroke="#fef3c7"
                    strokeWidth="1.5"
                  />

                  {/* Chú thích kỹ thuật */}
                  <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#cbd5e1">
                    <text x="160" y="264" textAnchor="middle">
                      Thùng gom nước · Lồng Ø{Math.round(drumRadiusM * 2000)} mm · Trục r ≈ {spoolRadiusMm} mm
                    </text>
                  </g>
                </svg>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
              {viewMode === 'top'
                ? 'Khi tốc độ quay tăng, quần áo ép sát hơn vào thành lồng đỏ; gia tốc ly tâm aₗₜ tăng theo bình phương ω và đẩy nước văng ra theo phương tiếp tuyến qua các lỗ.'
                : 'Kéo dứt khoát tay cầm dây quấn quanh trục bán kính nhỏ r giúp truyền tốc độ góc lớn xuống lồng quay. Nhấn "Giật dây kéo" để quan sát hành trình dây và pha quay quán tính.'}
            </p>
          </div>

          {/* Live Curve Chart: aₗₜ theo n */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Đường cong gia tốc ly tâm <span className="font-mono">aₗₜ(n) = ω² · R</span>
              </h3>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                R = {formatVnNumber(drumRadiusM, 2)} m
              </span>
            </div>
            <svg viewBox="0 0 560 175" className="w-full h-auto" role="img" aria-label="Đồ thị gia tốc ly tâm theo tốc độ quay">
              {/* Lưới ngang */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = chartCurve.bottom - t * (chartCurve.bottom - chartCurve.top);
                const val = Math.round(t * chartCurve.yCeiling);
                return (
                  <g key={`grid-y-${t}`}>
                    <line
                      x1={chartCurve.left}
                      y1={y}
                      x2={chartCurve.right}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={chartCurve.left - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748b"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Trục X mốc vòng/phút */}
              {[0, 300, 600, 900].map((n) => {
                const x = chartCurve.toX(n);
                return (
                  <g key={`grid-x-${n}`}>
                    <line
                      x1={x}
                      y1={chartCurve.bottom}
                      x2={x}
                      y2={chartCurve.bottom + 5}
                      stroke="#94a3b8"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y={chartCurve.bottom + 18}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748b"
                    >
                      {n}
                    </text>
                  </g>
                );
              })}

              <text
                x={(chartCurve.left + chartCurve.right) / 2}
                y="172"
                textAnchor="middle"
                fontSize="9.5"
                fill="#475569"
              >
                Tốc độ quay n (vòng/phút)
              </text>

              {/* Đường cong parabol */}
              <polyline
                fill="none"
                stroke="#1565c0"
                strokeWidth="2.5"
                points={chartCurve.points}
              />

              {/* 3 mốc thực nghiệm trên poster */}
              {BENCHMARK_ROWS.map((row) => {
                const bx = chartCurve.toX(row.rpm);
                const by = chartCurve.toY(computePhysics(row.rpm, drumRadiusM, spoolRadiusM).accel);
                return (
                  <circle
                    key={`bm-${row.rpm}`}
                    cx={bx}
                    cy={by}
                    r="3.5"
                    fill="#ffffff"
                    stroke="#64748b"
                    strokeWidth="1.8"
                  />
                );
              })}

              {/* Con trỏ giá trị hiện tại */}
              <line
                x1={chartCurve.currentX}
                y1={chartCurve.bottom}
                x2={chartCurve.currentX}
                y2={chartCurve.currentY}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={chartCurve.currentX}
                cy={chartCurve.currentY}
                r="5.5"
                fill="#dc2626"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Right Zone: Controls & Telemetry Deck (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Bảng điều khiển mô phỏng</h3>
              <p className="text-xs text-slate-500 mt-1">
                Thay đổi thông số hoặc nhấn giật dây để theo dõi tốc độ góc và gia tốc ly tâm.
              </p>
            </div>

            {/* 4 Live Readout Tiles (Single flat elevation, hairline border) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Tốc độ góc ω</div>
                <div className="font-mono tabular-nums text-xl font-semibold text-blue-700 mt-0.5">
                  {formatVnNumber(physics.omega, 1)}
                  <span className="text-xs font-normal text-slate-500 ml-1">rad/s</span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Gia tốc ly tâm aₗₜ</div>
                <div className="font-mono tabular-nums text-xl font-semibold text-red-600 mt-0.5">
                  {Math.round(physics.accel)}
                  <span className="text-xs font-normal text-slate-500 ml-1">m/s²</span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">So với trọng trường g</div>
                <div className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-0.5">
                  ≈ {Math.round(physics.gRatio)}
                  <span className="text-xs font-normal text-slate-500 ml-1">g</span>
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Tốc độ kéo dây v</div>
                <div className="font-mono tabular-nums text-xl font-semibold text-amber-700 mt-0.5">
                  {formatVnNumber(physics.pullSpeed, 2)}
                  <span className="text-xs font-normal text-slate-500 ml-1">m/s</span>
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-5 pt-2 border-t border-slate-200">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="rpm-slider" className="text-sm font-semibold text-slate-800">
                    Tốc độ quay n
                  </label>
                  <span className="font-mono tabular-nums text-sm font-semibold text-blue-700">
                    {Math.round(rpm)} vòng/phút
                  </span>
                </div>
                <input
                  id="rpm-slider"
                  type="range"
                  min={0}
                  max={1000}
                  step={10}
                  value={rpm}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setSimMode('steady');
                    setIsPaused(false);
                    setRpm(next);
                    rpmRef.current = next;
                  }}
                  className="range-stem w-full"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1.5 tabular-nums">
                  <span>0</span>
                  <span>300</span>
                  <span>600</span>
                  <span>900</span>
                  <span>1000</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="drum-radius-slider" className="text-sm font-medium text-slate-700">
                    Bán kính lồng quay R
                  </label>
                  <span className="font-mono tabular-nums text-sm font-medium text-slate-900">
                    {formatVnNumber(drumRadiusM, 2)} m (Ø{Math.round(drumRadiusM * 2000)} mm)
                  </span>
                </div>
                <input
                  id="drum-radius-slider"
                  type="range"
                  min={0.08}
                  max={0.16}
                  step={0.01}
                  value={drumRadiusM}
                  onChange={(e) => setDrumRadiusM(Number(e.target.value))}
                  className="range-stem w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="spool-radius-slider" className="text-sm font-medium text-slate-700">
                    Bán kính trục quấn dây r
                  </label>
                  <span className="font-mono tabular-nums text-sm font-medium text-slate-900">
                    {spoolRadiusMm} mm (R/r = {formatVnNumber(drumRadiusM / spoolRadiusM, 1)})
                  </span>
                </div>
                <input
                  id="spool-radius-slider"
                  type="range"
                  min={8}
                  max={20}
                  step={1}
                  value={spoolRadiusMm}
                  onChange={(e) => setSpoolRadiusMm(Number(e.target.value))}
                  className="range-stem w-full"
                />
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handlePullCord}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span>Giật dây kéo (900 vòng/phút)</span>
            </button>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Tiếp tục' : 'Tạm dừng'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPaused(false);
                  setSimMode('steady');
                  setRpm(0);
                  rpmRef.current = 0;
                }}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Dừng</span>
              </button>

              <button
                type="button"
                onClick={handleResetCadV3}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Poster Benchmark Calculation Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-700 shrink-0" />
            <h3 className="text-base font-bold text-slate-900">
              Bảng kết quả tính toán nổi bật (Chuẩn CAD V3, R = 0,11 m)
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Chọn một hàng để nạp nhanh thông số vào bộ mô phỏng
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Tốc độ quay n</th>
                <th className="py-3 px-5">Tốc độ góc ω</th>
                <th className="py-3 px-5">Gia tốc ly tâm a</th>
                <th className="py-3 px-5">So với g</th>
                <th className="py-3 px-5 hidden sm:table-cell">Đánh giá vận hành</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {BENCHMARK_ROWS.map((row) => {
                const isActive =
                  Math.round(rpm) === row.rpm &&
                  Math.abs(drumRadiusM - CAD_V3_DEFAULTS.drumRadiusM) < 0.001;
                return (
                  <tr
                    key={row.rpm}
                    onClick={() => handleSetBenchmark(row.rpm)}
                    className={`cursor-pointer transition-colors ${
                      isActive ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-5 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {row.rpm} vòng/phút
                    </td>
                    <td className="py-3.5 px-5 font-mono tabular-nums text-blue-700 whitespace-nowrap">
                      {row.omegaLabel}
                    </td>
                    <td className="py-3.5 px-5 font-mono tabular-nums text-emerald-700 font-medium whitespace-nowrap">
                      {row.accelLabel}
                    </td>
                    <td className="py-3.5 px-5 font-mono tabular-nums text-red-700 font-semibold whitespace-nowrap">
                      {row.gLabel}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 hidden sm:table-cell">
                      {row.description}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
