export const PROJECT_ASSETS = {
  poster:
    '/assets/aistudio/1798013270230_643516718909316911_5797526976643210677_868a404569ed966932760cad051ebff6_a2f87298.jpg',
  fabrication:
    '/assets/aistudio/1798013327392_643516718909316911_5797526976643210677_ea2f7faf8028046332acf8ea27d68167_5eaa9f29.jpg',
} as const;

export const CAD_V3_DEFAULTS = {
  drumRadiusM: 0.11, // Ø220 mm => R = 0.11 m
  spoolRadiusM: 0.011, // r ≈ 11 mm
  gravity: 9.81, // m/s²
} as const;

export interface MachinePart {
  id: number;
  name: string;
  shortRole: string;
  detail: string;
  spec: string;
  accentColor: string;
  labelX: number;
  labelY: number;
}

export const MACHINE_PARTS: MachinePart[] = [
  {
    id: 1,
    name: 'Khung thép hộp',
    shortRole: 'Chịu lực chính, giữ vững toàn bộ máy',
    detail:
      'Kết cấu khung chữ U ngược đứng vững trên đế vuông rộng, phân tán tải trọng khi lồng quay ở tốc độ cao.',
    spec: 'Thép hộp 25 × 25 mm · Kích thước 400 × 360 × 650 mm',
    accentColor: '#1565C0',
    labelX: 100,
    labelY: 56,
  },
  {
    id: 2,
    name: 'Trục đứng',
    shortRole: 'Truyền mô-men xoắn xuống lồng vắt',
    detail:
      'Trục thép đồng tâm đi qua ổ bi trên thanh ngang, nối cứng với thanh giằng đáy lồng để giữ lồng quay cân bằng.',
    spec: 'Đồng tâm ổ bi · Truyền chuyển động trực tiếp',
    accentColor: '#334155',
    labelX: 160,
    labelY: 16,
  },
  {
    id: 3,
    name: 'Lồng quay',
    shortRole: 'Đục lỗ xung quanh để thoát nước ly tâm',
    detail:
      'Chế tạo từ thùng nhựa đỏ nhẹ, bền, khoan đều hàng lỗ xung quanh thành để nước thoát nhanh theo phương tiếp tuyến.',
    spec: 'Đường kính Ø220 mm (R = 0,11 m)',
    accentColor: '#DC2626',
    labelX: 160,
    labelY: 145,
  },
  {
    id: 4,
    name: 'Dây kéo & đầu kéo',
    shortRole: 'Tạo chuyển động quay tốc độ cao',
    detail:
      'Dây quấn quanh lõi trục bán kính nhỏ r ≈ 11 mm. Giật mạnh tay cầm giúp chuyển tốc độ kéo v thành tốc độ góc ω lớn.',
    spec: 'Bán kính quấn dây r ≈ 11 mm · Tỉ số R/r = 10',
    accentColor: '#D97706',
    labelX: 256,
    labelY: 64,
  },
  {
    id: 5,
    name: 'Thùng gom nước',
    shortRole: 'Thu nước văng ra từ lồng quay',
    detail:
      'Đặt bao bên ngoài lồng quay màu đỏ khi vận hành thực tế để hứng toàn bộ nước văng ra, giữ khu vực xung quanh khô ráo.',
    spec: 'Bao ngoài đồng tâm lồng vắt',
    accentColor: '#0284C7',
    labelX: 224,
    labelY: 160,
  },
  {
    id: 6,
    name: 'Vỏ bảo vệ',
    shortRole: 'Che chắn an toàn khi lồng quay nhanh',
    detail:
      'Ngăn người sử dụng tiếp xúc trực tiếp với lồng đang quay tốc độ cao và hạn chế giọt nước bắn ngược ra ngoài.',
    spec: 'An toàn cơ học khi quay 600–900 vòng/phút',
    accentColor: '#475569',
    labelX: 98,
    labelY: 122,
  },
  {
    id: 7,
    name: 'Thanh liên kết đáy',
    shortRole: 'Cố định chân đế chống rung lắc',
    detail:
      'Hệ thanh thép hộp hàn kín tạo mặt phẳng đáy hình chữ nhật 400 × 360 mm giúp máy bám chắc trên nền đất hoặc sàn nhà.',
    spec: 'Bản đế chữ nhật 400 × 360 mm',
    accentColor: '#334155',
    labelX: 160,
    labelY: 224,
  },
  {
    id: 8,
    name: 'Dây giằng',
    shortRole: 'Tăng độ cứng vững cho kết cấu khung',
    detail:
      'Các thanh chéo hai bên khóa tam giác cứng giữa khung đứng và đế ngang, giảm rung lắc ngang khi giật dây kéo.',
    spec: 'Thanh giằng chéo đối xứng hai bên',
    accentColor: '#475569',
    labelX: 74,
    labelY: 174,
  },
];

export interface CadSpecRow {
  label: string;
  value: string;
  note: string;
}

export const CAD_V3_SPECS: CadSpecRow[] = [
  { label: 'Kích thước khung', value: '400 × 360 × 650 mm', note: 'Dài × Rộng × Cao' },
  { label: 'Thép hộp sử dụng', value: '25 × 25 mm', note: 'Khung đứng, đế và giằng chéo' },
  { label: 'Đường kính lồng quay', value: 'Ø220 mm', note: 'Bán kính R = 0,11 m' },
  { label: 'Bán kính quấn dây', value: 'r ≈ 11 mm', note: 'Tỉ lệ R / r = 10 lần' },
];

export interface OperatingStage {
  step: string;
  title: string;
  summary: string;
  formula: string;
  formulaCaption: string;
}

export const OPERATING_STAGES: OperatingStage[] = [
  {
    step: 'Giai đoạn 1',
    title: 'Truyền động tăng tốc',
    summary:
      'Khi người dùng giật mạnh dây kéo quấn quanh trục có bán kính nhỏ r, trục đứng và lồng quay nhận được tốc độ góc lớn ngay lập tức.',
    formula: 'ω = v / r',
    formulaCaption: 'Bán kính trục càng nhỏ, tốc độ quay ω càng nhanh.',
  },
  {
    step: 'Giai đoạn 2',
    title: 'Duy trì chuyển động',
    summary:
      'Sau khi hết hành trình dây kéo, nhờ quán tính của khối lồng và quần áo ướt, lồng vẫn tiếp tục quay tròn ổn định trong nhiều giây.',
    formula: 'L = I · ω',
    formulaCaption: 'Quán tính quay giúp duy trì tốc độ mà không cần kéo liên tục.',
  },
  {
    step: 'Giai đoạn 3',
    title: 'Tách nước bằng lực ly tâm',
    summary:
      'Dưới tác dụng của gia tốc hướng tâm lớn (tới khoảng 100 g), nước tách khỏi sợi vải và văng ra ngoài qua các lỗ trên thành lồng.',
    formula: 'aₗₜ = ω² · R',
    formulaCaption: 'Gia tốc tăng theo bình phương tốc độ góc ω.',
  },
];

export interface BenchmarkRow {
  rpm: number;
  omegaLabel: string;
  accelLabel: string;
  gLabel: string;
  description: string;
}

export const BENCHMARK_ROWS: BenchmarkRow[] = [
  {
    rpm: 300,
    omegaLabel: '31,4 rad/s',
    accelLabel: '≈ 109 m/s²',
    gLabel: '≈ 11 g',
    description: 'Khởi động vắt nhẹ',
  },
  {
    rpm: 600,
    omegaLabel: '62,8 rad/s',
    accelLabel: '≈ 434 m/s²',
    gLabel: '≈ 44 g',
    description: 'Vắt hiệu quả ổn định',
  },
  {
    rpm: 900,
    omegaLabel: '94,2 rad/s',
    accelLabel: '≈ 977 m/s²',
    gLabel: '≈ 100 g',
    description: 'Vắt kiệt khi giật dứt khoát',
  },
];

export const USAGE_STEPS = [
  {
    number: '01',
    title: 'Đặt máy nền phẳng',
    description:
      'Đặt khung thép hộp lên bề mặt bằng phẳng, chắc chắn để máy không bị xê dịch khi giật dây.',
  },
  {
    number: '02',
    title: 'Xếp quần áo đều',
    description:
      'Vắt sơ quần áo rồi phân bố đều quanh thành lồng quay để tránh mất cân bằng động.',
  },
  {
    number: '03',
    title: 'Giật dây, chờ quay',
    description:
      'Giật dứt khoát dây kéo để trục tăng tốc và để lồng tự quay vắt nước nhờ quán tính.',
  },
  {
    number: '04',
    title: 'Lặp lại & Phơi đồ',
    description:
      'Lặp lại thao tác 2–3 lần để đạt độ khô mong muốn, sau đó lấy quần áo ra phơi.',
  },
];

export const TEAM_MEMBERS = [
  'Vi Ngọc Hiển',
  'Triệu Đình Trí Dũng',
  'Lê Minh Dũng',
  'Trần Mai Linh',
];

export function computePhysics(rpm: number, drumRadiusM: number, spoolRadiusM: number) {
  const omega = (rpm * 2 * Math.PI) / 60;
  const accel = omega * omega * drumRadiusM;
  const gRatio = accel / CAD_V3_DEFAULTS.gravity;
  const pullSpeed = omega * spoolRadiusM;
  const rimSpeed = omega * drumRadiusM;
  return { omega, accel, gRatio, pullSpeed, rimSpeed };
}

export function formatVnNumber(value: number, decimals: number): string {
  return value.toFixed(decimals).replace('.', ',');
}
