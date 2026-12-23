import { MACHINE_PARTS } from '../data/projectData';

interface CadBlueprintProps {
  selectedPartId: number | null;
  onSelectPart?: (partId: number) => void;
  showDimensions?: boolean;
  showCallouts?: boolean;
}

export function CadBlueprint({
  selectedPartId,
  onSelectPart,
  showDimensions = true,
  showCallouts = true,
}: CadBlueprintProps) {
  const isHighlighted = (id: number) => selectedPartId === id;
  const isDimmed = (id: number) => selectedPartId !== null && selectedPartId !== id;

  const partOpacity = (id: number) => (isDimmed(id) ? 0.35 : 1);

  return (
    <svg
      viewBox="0 0 360 280"
      className="w-full h-full select-none"
      role="img"
      aria-label="Sơ đồ kỹ thuật CAD V3 máy vắt quần áo bằng dây kéo"
    >
      <defs>
        <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="0.5"
            opacity="0.55"
          />
        </pattern>
      </defs>

      {/* Nền lưới bản vẽ */}
      <rect x="0" y="0" width="360" height="280" fill="url(#cadGrid)" />

      {/* Đường kích thước chiều cao 650 mm */}
      {showDimensions && (
        <g stroke="#64748b" strokeWidth="1" fill="#475569" fontFamily="IBM Plex Mono, monospace">
          <line x1="34" y1="36" x2="34" y2="232" />
          <line x1="28" y1="36" x2="40" y2="36" />
          <line x1="28" y1="232" x2="40" y2="232" />
          <text
            x="24"
            y="138"
            fontSize="9"
            textAnchor="middle"
            transform="rotate(-90 24 138)"
            fontWeight="600"
          >
            650 mm
          </text>

          {/* Chiều rộng đế 400 mm */}
          <line x1="68" y1="254" x2="292" y2="254" />
          <line x1="68" y1="248" x2="68" y2="260" />
          <line x1="292" y1="248" x2="292" y2="260" />
          <text x="180" y="268" fontSize="9" textAnchor="middle" fontWeight="600">
            400 × 360 mm
          </text>
        </g>
      )}

      {/* 7. Thanh liên kết đáy (Đế khung) */}
      <g
        style={{ opacity: partOpacity(7), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(7)}
      >
        <polygon
          points="78,214 282,214 300,234 60,234"
          fill={isHighlighted(7) ? '#bfdbfe' : '#cbd5e1'}
          stroke={isHighlighted(7) ? '#1565c0' : '#475569'}
          strokeWidth={isHighlighted(7) ? 2.5 : 1.75}
        />
        <polygon
          points="94,218 266,218 278,229 82,229"
          fill="#f1f5f9"
          stroke={isHighlighted(7) ? '#1565c0' : '#64748b'}
          strokeWidth="1"
        />
      </g>

      {/* 5. Thùng gom nước (viền nét đứt bao ngoài lồng) */}
      <g
        style={{ opacity: partOpacity(5), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(5)}
      >
        <path
          d="M114,96 L246,96 L232,210 L128,210 Z"
          fill={isHighlighted(5) ? 'rgba(2, 132, 199, 0.14)' : 'rgba(2, 132, 199, 0.05)'}
          stroke={isHighlighted(5) ? '#0284c7' : '#38bdf8'}
          strokeWidth={isHighlighted(5) ? 2.4 : 1.4}
          strokeDasharray="5 3"
        />
      </g>

      {/* 6. Vỏ bảo vệ (vòng che an toàn bên ngoài) */}
      <g
        style={{ opacity: partOpacity(6), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(6)}
      >
        <ellipse
          cx="180"
          cy="96"
          rx="66"
          ry="13"
          fill="none"
          stroke={isHighlighted(6) ? '#0f172a' : '#64748b'}
          strokeWidth={isHighlighted(6) ? 2.5 : 1.25}
          strokeDasharray="3 3"
        />
      </g>

      {/* 8. Dây giằng / Thanh giằng chéo */}
      <g
        style={{ opacity: partOpacity(8), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(8)}
      >
        <line
          x1="84"
          y1="220"
          x2="112"
          y2="104"
          stroke={isHighlighted(8) ? '#1565c0' : '#475569'}
          strokeWidth={isHighlighted(8) ? 8 : 6}
          strokeLinecap="round"
        />
        <line
          x1="84"
          y1="220"
          x2="112"
          y2="104"
          stroke={isHighlighted(8) ? '#93c5fd' : '#cbd5e1'}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="276"
          y1="220"
          x2="248"
          y2="104"
          stroke={isHighlighted(8) ? '#1565c0' : '#475569'}
          strokeWidth={isHighlighted(8) ? 8 : 6}
          strokeLinecap="round"
        />
        <line
          x1="276"
          y1="220"
          x2="248"
          y2="104"
          stroke={isHighlighted(8) ? '#93c5fd' : '#cbd5e1'}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      {/* 1. Khung thép hộp chữ U đứng */}
      <g
        style={{ opacity: partOpacity(1), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(1)}
      >
        <path
          d="M112,218 L112,38 L248,38 L248,218"
          fill="none"
          stroke={isHighlighted(1) ? '#1565c0' : '#475569'}
          strokeWidth={isHighlighted(1) ? 12 : 10}
          strokeLinejoin="round"
        />
        <path
          d="M112,218 L112,38 L248,38 L248,218"
          fill="none"
          stroke={isHighlighted(1) ? '#bfdbfe' : '#e2e8f0'}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </g>

      {/* 3. Lồng quay màu đỏ */}
      <g
        style={{ opacity: partOpacity(3), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(3)}
      >
        <path
          d="M126,100 L234,100 L218,204 L142,204 Z"
          fill="#dc2626"
          stroke={isHighlighted(3) ? '#7f1d1d' : '#991b1b'}
          strokeWidth={isHighlighted(3) ? 2.5 : 1.75}
        />
        <ellipse
          cx="180"
          cy="100"
          rx="54"
          ry="11.5"
          fill="#ef4444"
          stroke="#991b1b"
          strokeWidth="1.5"
        />
        <ellipse cx="180" cy="100" rx="45" ry="7.5" fill="#991b1b" />
        {/* Thanh thép giữ trục bên trong lồng như ảnh thực tế */}
        <line x1="138" y1="100" x2="222" y2="100" stroke="#cbd5e1" strokeWidth="4" />
        {/* Các lỗ thoát nước */}
        <g fill="#450a0a" opacity="0.6">
          {[142, 158, 174, 190, 206, 222].map((x) => (
            <circle key={`r1-${x}`} cx={x} cy={128} r="2.7" />
          ))}
          {[146, 162, 178, 194, 210].map((x) => (
            <circle key={`r2-${x}`} cx={x} cy={148} r="2.7" />
          ))}
          {[150, 166, 182, 198, 214].map((x) => (
            <circle key={`r3-${x}`} cx={x} cy={168} r="2.7" />
          ))}
          {[154, 170, 186, 202].map((x) => (
            <circle key={`r4-${x}`} cx={x} cy={188} r="2.7" />
          ))}
        </g>
        {showDimensions && (
          <g fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#7f1d1d">
            <text x="180" y="120" textAnchor="middle" fill="#fee2e2" fontWeight="600">
              Ø220 mm
            </text>
          </g>
        )}
      </g>

      {/* 2. Trục đứng & Ổ bi */}
      <g
        style={{ opacity: partOpacity(2), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(2)}
      >
        <line
          x1="180"
          y1="26"
          x2="180"
          y2="196"
          stroke={isHighlighted(2) ? '#1565c0' : '#1e293b'}
          strokeWidth={isHighlighted(2) ? 6.5 : 5}
          strokeLinecap="round"
        />
        {/* Ổ bi trên thanh ngang khung */}
        <rect
          x="166"
          y="33"
          width="28"
          height="10"
          rx="2.5"
          fill="#0f172a"
          stroke={isHighlighted(2) ? '#3b82f6' : '#475569'}
          strokeWidth="1.5"
        />
        {/* Lõi quấn dây r ≈ 11 mm */}
        <rect
          x="170"
          y="54"
          width="20"
          height="16"
          rx="2"
          fill="#334155"
          stroke={isHighlighted(2) ? '#3b82f6' : '#1e293b'}
          strokeWidth="1.2"
        />
      </g>

      {/* 4. Dây kéo & Đầu kéo */}
      <g
        style={{ opacity: partOpacity(4), transition: 'opacity 180ms ease' }}
        className={onSelectPart ? 'cursor-pointer' : undefined}
        onClick={() => onSelectPart?.(4)}
      >
        <line
          x1="190"
          y1="62"
          x2="294"
          y2="78"
          stroke={isHighlighted(4) ? '#b45309' : '#d97706'}
          strokeWidth={isHighlighted(4) ? 3.5 : 2.5}
          strokeDasharray="5 2"
        />
        <rect
          x="292"
          y="71"
          width="22"
          height="13"
          rx="4"
          fill="#d97706"
          stroke="#78350f"
          strokeWidth="1.5"
        />
        {showDimensions && (
          <text
            x="228"
            y="57"
            fontSize="8.5"
            fontFamily="IBM Plex Mono, monospace"
            fill="#92400e"
            fontWeight="600"
          >
            r ≈ 11 mm
          </text>
        )}
      </g>

      {/* Điểm đánh số tương tác cho 8 bộ phận */}
      {showCallouts &&
        MACHINE_PARTS.map((part) => {
          const active = selectedPartId === part.id;
          // Map coordinate nicely to 360x280 frame
          const coords: Record<number, [number, number]> = {
            1: [112, 62],
            2: [180, 22],
            3: [180, 158],
            4: [303, 77],
            5: [242, 168],
            6: [114, 100],
            7: [180, 232],
            8: [94, 178],
          };
          const [cx, cy] = coords[part.id];
          return (
            <g
              key={part.id}
              onClick={() => onSelectPart?.(part.id)}
              className="cursor-pointer"
              style={{ transition: 'transform 150ms ease' }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={active ? 11 : 9}
                fill={active ? part.accentColor : '#ffffff'}
                stroke={part.accentColor}
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy + 3.2}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill={active ? '#ffffff' : '#0f172a'}
              >
                {part.id}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
