/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Maximize, 
  HelpCircle, 
  FlaskConical, 
  Info, 
  BookOpen, 
  Cpu, 
  CircleDot,
  CheckCircle2,
  Atom as AtomIcon
} from "lucide-react";

// ==========================================================
// ELEMENT DATABASE
// ==========================================================
interface ElementData {
  symbol: string;
  name: string;
  nameVi: string;
  atomicNumber: number;
  atomicMass: number;
  protons: number;
  neutrons: number;
  electrons: number;
  valence: number;
  shells: number[]; // e.g. [2, 6]
  color: string;
  nucleusColor: string;
}

const ELEMENT_DATABASE: Record<string, ElementData> = {
  H: {
    symbol: "H",
    name: "Hydrogen",
    nameVi: "Hiđrô",
    atomicNumber: 1,
    atomicMass: 1.008,
    protons: 1,
    neutrons: 0,
    electrons: 1,
    valence: 1,
    shells: [1],
    color: "#4DA3FF",
    nucleusColor: "#1D4ED8",
  },
  O: {
    symbol: "O",
    name: "Oxygen",
    nameVi: "Ôxy",
    atomicNumber: 8,
    atomicMass: 15.999,
    protons: 8,
    neutrons: 8,
    electrons: 8,
    valence: 6,
    shells: [2, 6],
    color: "#FF5C5C",
    nucleusColor: "#C62828",
  },
  N: {
    symbol: "N",
    name: "Nitrogen",
    nameVi: "Nitơ",
    atomicNumber: 7,
    atomicMass: 14.007,
    protons: 7,
    neutrons: 7,
    electrons: 7,
    valence: 5,
    shells: [2, 5],
    color: "#5C8AFF",
    nucleusColor: "#1E40AF",
  },
  C: {
    symbol: "C",
    name: "Carbon",
    nameVi: "Cacbon",
    atomicNumber: 6,
    atomicMass: 12.011,
    protons: 6,
    neutrons: 6,
    electrons: 6,
    valence: 4,
    shells: [2, 4],
    color: "#7E7E7E",
    nucleusColor: "#2D2D2D",
  },
  Cl: {
    symbol: "Cl",
    name: "Chlorine",
    nameVi: "Clo",
    atomicNumber: 17,
    atomicMass: 35.45,
    protons: 17,
    neutrons: 18,
    electrons: 17,
    valence: 7,
    shells: [2, 8, 7],
    color: "#2ECC71",
    nucleusColor: "#1B8043",
  },
  S: {
    symbol: "S",
    name: "Sulfur",
    nameVi: "Lưu huỳnh",
    atomicNumber: 16,
    atomicMass: 32.06,
    protons: 16,
    neutrons: 16,
    electrons: 16,
    valence: 6,
    shells: [2, 8, 6],
    color: "#E8C547",
    nucleusColor: "#A68005",
  },
};

// ==========================================================
// MOLECULE DATABASE
// ==========================================================
interface AtomConfig {
  symbol: string;
  x: number;      // initial state distance x
  y: number;
  finalX: number; // bonded state distance x
  finalY: number;
}

interface BondConfig {
  a: number; // Atom index A
  b: number; // Atom index B
  type: number; // 1: single, 2: double, 3: triple
}

interface MoleculeData {
  key: string;
  formula: string;
  fullName: string;
  nameVi: string;
  atoms: AtomConfig[];
  bonds: BondConfig[];
  valenceInfo: string;
  atomInfo: string;
  explanations: string[];
}

const MOLECULES: Record<string, MoleculeData> = {
  H2: {
    key: "H2",
    formula: "H₂",
    fullName: "Hydrogen (H₂)",
    nameVi: "Khí Hiđrô (H₂)",
    atoms: [
      { symbol: "H", x: -220, y: 0, finalX: -70, finalY: 0 },
      { symbol: "H", x: 220, y: 0, finalX: 70, finalY: 0 }
    ],
    bonds: [{ a: 0, b: 1, type: 1 }],
    valenceInfo: "Mỗi nguyên tử H có 1 electron lớp ngoài cùng. Chúng cần thêm 1 electron để đạt cấu hình Helium bền vững.",
    atomInfo: "Hydrogen (Z=1). Cấu hình e: 1s¹. Lớp ngoài cùng có 1 electron.",
    explanations: [
      "Hai nguyên tử Hydrogen (H) tiến lại gần nhau. Mỗi nguyên tử sở hữu một electron độc thân duy nhất chuyển động xung quanh hạt nhân.",
      "Lớp vỏ electron (orbital 1s) của hai nguyên tử bắt đầu tiếp xúc và xen phủ vào nhau, tạo thành một vùng không gian chung.",
      "Hai electron (mỗi H đóng góp 1e) bắt đầu đi vào quỹ đạo chung hình số 8, di chuyển bao quanh cả hai hạt nhân để giữ liên kết.",
      "Liên kết cộng hóa trị đơn H—H đã hình thành ổn định. Cả hai nguyên tử H đều đạt cấu hình electron bền vững 2e của khí hiếm Helium."
    ]
  },
  O2: {
    key: "O2",
    formula: "O₂",
    fullName: "Oxygen (O₂)",
    nameVi: "Khí Ôxy (O₂)",
    atoms: [
      { symbol: "O", x: -250, y: 0, finalX: -90, finalY: 0 },
      { symbol: "O", x: 250, y: 0, finalX: 90, finalY: 0 }
    ],
    bonds: [{ a: 0, b: 1, type: 2 }],
    valenceInfo: "Mỗi nguyên tử O có 6 electron lớp ngoài cùng. Chúng đóng góp chung 2 cặp electron để cùng đạt cấu hình bát tử 8e.",
    atomInfo: "Oxygen (Z=8). Cấu hình e: 1s² 2s² 2p⁴. Lớp ngoài cùng (n=2) có 6 electron.",
    explanations: [
      "Hai nguyên tử Oxygen (O) di chuyển lại gần nhau. Mỗi nguyên tử có 6 electron lớp ngoài cùng, thiếu 2 electron để đạt cấu hình bát tử.",
      "Các lớp vỏ electron ngoài cùng chạm nhau và xen phủ, chuẩn bị cho quá trình góp chung electron.",
      "Mỗi nguyên tử Oxygen đóng góp 2 electron. Tổng cộng có 4 electron (2 cặp e dùng chung) chuyển động trên các quỹ đạo hình số 8 đan xen.",
      "Liên kết cộng hóa trị đôi O=O hình thành bền vững. Mỗi nguyên tử đều đạt cấu hình 8e lớp ngoài vững chắc giống khí hiếm Neon."
    ]
  },
  N2: {
    key: "N2",
    formula: "N₂",
    fullName: "Nitrogen (N₂)",
    nameVi: "Khí Nitơ (N₂)",
    atoms: [
      { symbol: "N", x: -250, y: 0, finalX: -85, finalY: 0 },
      { symbol: "N", x: 250, y: 0, finalX: 85, finalY: 0 }
    ],
    bonds: [{ a: 0, b: 1, type: 3 }],
    valenceInfo: "Mỗi nguyên tử N có 5 electron lớp ngoài cùng. Chúng đóng góp chung 3 cặp electron để hình thành liên kết ba cực bền.",
    atomInfo: "Nitrogen (Z=7). Cấu hình e: 1s² 2s² 2p³. Lớp ngoài cùng (n=2) có 5 electron.",
    explanations: [
      "Hai nguyên tử Nitrogen (N) tiến lại sát nhau. Mỗi nguyên tử có 5 electron lớp ngoài cùng và cần thêm 3 electron để bão hòa vỏ.",
      "Lớp vỏ của hai nguyên tử N xen phủ mạnh mẽ, tạo khoảng cách liên kết rất ngắn đặc trưng.",
      "Mỗi nguyên tử N đóng góp 3 electron độc thân. Có 6 electron (3 cặp e dùng chung) chuyển động cực nhanh trên 3 quỹ đạo số 8 xoắn chiều.",
      "Liên kết cộng hóa trị ba N≡N siêu bền được tạo lập thành công. Phân tử đạt cấu hình 8e khí hiếm Neon và cực kỳ trơ ở nhiệt độ thường."
    ]
  },
  Cl2: {
    key: "Cl2",
    formula: "Cl₂",
    fullName: "Chlorine (Cl₂)",
    nameVi: "Khí Clo (Cl₂)",
    atoms: [
      { symbol: "Cl", x: -270, y: 0, finalX: -105, finalY: 0 },
      { symbol: "Cl", x: 270, y: 0, finalX: 105, finalY: 0 }
    ],
    bonds: [{ a: 0, b: 1, type: 1 }],
    valenceInfo: "Mỗi nguyên tử Cl có 7 electron lớp ngoài cùng. Chúng đóng góp chung 1 cặp electron để đạt cấu hình bão hòa 8e.",
    atomInfo: "Chlorine (Z=17). Cấu hình e: 1s² 2s² 2p⁶ 3s² 3p⁵. Lớp ngoài cùng (n=3) có 7 electron.",
    explanations: [
      "Hai nguyên tử Chlorine (Cl) tiến sát lại gần nhau. Mỗi Cl có tới 7 electron lớp ngoài cùng, chỉ thiếu đúng 1e để đạt bát tử.",
      "Orbital 3p chứa electron độc thân của hai nguyên tử bắt đầu xen phủ trục trực tiếp với nhau.",
      "Mỗi nguyên tử Cl góp chung 1 electron độc thân để tạo thành 1 cặp electron dùng chung chuyển động tuần hoàn giữa hai hạt nhân.",
      "Liên kết cộng hóa trị đơn Cl—Cl hình thành bền vững. Cả hai nguyên tử đều đạt cấu hình bão hòa 8e giống như khí hiếm Argon."
    ]
  },
  NH3: {
    key: "NH3",
    formula: "NH₃",
    fullName: "Ammonia (NH₃)",
    nameVi: "Khí Amôniắc (NH₃)",
    atoms: [
      { symbol: "N", x: 0, y: -40, finalX: 0, finalY: 0 },
      { symbol: "H", x: -200, y: -120, finalX: -100, finalY: -60 },
      { symbol: "H", x: 200, y: -120, finalX: 100, finalY: -60 },
      { symbol: "H", x: 0, y: 220, finalX: 0, finalY: 110 }
    ],
    bonds: [
      { a: 0, b: 1, type: 1 },
      { a: 0, b: 2, type: 1 },
      { a: 0, b: 3, type: 1 }
    ],
    valenceInfo: "N có 5 electron lớp ngoài cùng, đóng góp 3e để tạo 3 liên kết đơn với 3 nguyên tử H. N còn lại 1 cặp electron chưa liên kết.",
    atomInfo: "Nitơ (Z=7) có 5e lớp ngoài cùng. Hiđrô (Z=1) có 1e lớp ngoài cùng.",
    explanations: [
      "Một nguyên tử Nitrogen ở vị trí trung tâm, và ba nguyên tử Hydrogen tiến lại gần từ ba hướng khác nhau.",
      "Lớp vỏ của ba nguyên tử H đồng loạt tiếp xúc và xen phủ với orbital của nguyên tử N ở các vùng không gian định hướng.",
      "N góp 3e độc thân cùng với 1e của mỗi H tạo ra 3 cặp electron dùng chung. Mỗi liên kết đơn N—H có 1 cặp electron chuyển động hình số 8.",
      "Phân tử NH₃ có dạng hình chóp tam giác được hình thành. N đạt cấu hình 8e bền vững, mỗi H đạt cấu hình bão hòa 2e bền vững."
    ]
  },
  H2O: {
    key: "H2O",
    formula: "H₂O",
    fullName: "Water (H₂O)",
    nameVi: "Nước (H₂O)",
    atoms: [
      { symbol: "O", x: 0, y: -40, finalX: 0, finalY: 0 },
      { symbol: "H", x: -210, y: 130, finalX: -105, finalY: 65 },
      { symbol: "H", x: 210, y: 130, finalX: 105, finalY: 65 }
    ],
    bonds: [
      { a: 0, b: 1, type: 1 },
      { a: 0, b: 2, type: 1 }
    ],
    valenceInfo: "O có 6 electron lớp ngoài cùng, đóng góp 2e để dùng chung với 2 nguyên tử H. O còn lại 2 cặp electron chưa tham gia liên kết.",
    atomInfo: "Oxygen (Z=8) có 6e lớp ngoài cùng. Hydrogen (Z=1) có 1e lớp ngoài cùng.",
    explanations: [
      "Một nguyên tử Oxygen ở trung tâm và hai nguyên tử Hydrogen tiến lại gần nhau tạo thành góc liên kết mở rộng.",
      "Orbital 1s của hai nguyên tử Hydrogen bắt đầu xen phủ với hai orbital 2p chứa electron độc thân của Oxygen.",
      "O góp 2e và mỗi H góp 1e tạo ra 2 cặp electron chia sẻ chung. Các electron dùng chung chạy tuần hoàn giữa hạt nhân O và các hạt nhân H.",
      "Phân tử nước H₂O hình thành có dạng hình gấp khúc (góc liên kết ~104.5°). O đạt 8e, hai H đạt 2e, tạo cấu trúc phân cực đặc biệt."
    ]
  },
  CO2: {
    key: "CO2",
    formula: "CO₂",
    fullName: "Carbon Dioxide (CO₂)",
    nameVi: "Khí Cacbonic (CO₂)",
    atoms: [
      { symbol: "C", x: 0, y: 0, finalX: 0, finalY: 0 },
      { symbol: "O", x: -280, y: 0, finalX: -110, finalY: 0 },
      { symbol: "O", x: 280, y: 0, finalX: 110, finalY: 0 }
    ],
    bonds: [
      { a: 0, b: 1, type: 2 },
      { a: 0, b: 2, type: 2 }
    ],
    valenceInfo: "C có 4 electron lớp ngoài cùng, đóng góp cả 4e để tạo 2 liên kết đôi với 2 nguyên tử O ở hai bên.",
    atomInfo: "Carbon (Z=6) có 4e lớp ngoài cùng. Oxygen (Z=8) có 6e lớp ngoài cùng.",
    explanations: [
      "Một nguyên tử Carbon ở trung tâm và hai nguyên tử Oxygen tiến lại từ hai bên đối xứng trên cùng một đường thẳng.",
      "Vỏ electron ngoài cùng của nguyên tử C bắt đầu tiếp xúc và xen phủ đồng thời với vỏ electron của hai nguyên tử O.",
      "C góp 4e (2e cho mỗi bên O), mỗi O góp 2e, tạo thành hai cụm liên kết đôi C=O. Mỗi bên có 4 electron di chuyển trên quỹ đạo kép phức tạp.",
      "Phân tử CO₂ dạng đường thẳng (tuyến tính) hoàn chỉnh. Tất cả các nguyên tử đều đạt trạng thái bão hòa 8e bền vững tối đa."
    ]
  },
  H2S: {
    key: "H2S",
    formula: "H₂S",
    fullName: "Hydrogen Sulfide (H₂S)",
    nameVi: "Khí Hiđrô Sunfua (H₂S)",
    atoms: [
      { symbol: "S", x: 0, y: -40, finalX: 0, finalY: 0 },
      { symbol: "H", x: -220, y: 130, finalX: -110, finalY: 65 },
      { symbol: "H", x: 220, y: 130, finalX: 110, finalY: 65 }
    ],
    bonds: [
      { a: 0, b: 1, type: 1 },
      { a: 0, b: 2, type: 1 }
    ],
    valenceInfo: "S có 6 electron lớp ngoài cùng (giống O), góp 2e để dùng chung với 2 nguyên tử H. S còn lại 2 cặp electron tự do.",
    atomInfo: "Sulfur (Z=16) có 6e lớp ngoài cùng. Hydrogen (Z=1) có 1e lớp ngoài cùng.",
    explanations: [
      "Một nguyên tử Sulfur có kích thước lớn hơn ở trung tâm và hai nguyên tử Hydrogen tiến lại gần nhau từ phía dưới.",
      "Các lớp vỏ electron của S và H chạm vào nhau và bắt đầu xen phủ orbital ngoài cùng.",
      "S góp 2e và mỗi H góp 1e hình thành 2 cặp electron dùng chung di chuyển giữa tâm S và từng H.",
      "Phân tử H₂S có hình gấp khúc góc khoảng ~92° hình thành bền vững. Sulfur đạt 8e bão hòa giống Argon, các H đạt 2e."
    ]
  },
  CH4: {
    key: "CH4",
    formula: "CH₄",
    fullName: "Methane (CH₄)",
    nameVi: "Khí Mêtan (CH₄)",
    atoms: [
      { symbol: "C", x: 0, y: 0, finalX: 0, finalY: 0 },
      { symbol: "H", x: 0, y: -220, finalX: 0, finalY: -110 },
      { symbol: "H", x: -220, y: 0, finalX: -110, finalY: 0 },
      { symbol: "H", x: 220, y: 0, finalX: 110, finalY: 0 },
      { symbol: "H", x: 0, y: 220, finalX: 0, finalY: 110 }
    ],
    bonds: [
      { a: 0, b: 1, type: 1 },
      { a: 0, b: 2, type: 1 },
      { a: 0, b: 3, type: 1 },
      { a: 0, b: 4, type: 1 }
    ],
    valenceInfo: "C có 4 electron lớp ngoài cùng, đóng góp cả 4e để dùng chung với 4 nguyên tử H tạo thành cấu hình bát tử bão hòa hoàn hảo.",
    atomInfo: "Carbon (Z=6) có 4e lớp ngoài cùng. Hydrogen (Z=1) có 1e lớp ngoài cùng.",
    explanations: [
      "Nguyên tử Carbon ở trung tâm, bốn nguyên tử Hydrogen phân bố đều xung quanh bắt đầu di chuyển đồng loạt hướng về Carbon.",
      "Vỏ của bốn nguyên tử H xen phủ đồng loạt với bốn nhánh orbital lai hóa sp³ định hướng không gian của Carbon.",
      "C góp 4e và mỗi H góp 1e, tạo thành 4 cặp electron dùng chung (4 liên kết đơn C—H) chạy đan xen nhịp nhàng.",
      "Phân tử Methane (CH₄) hình thành với cấu trúc tứ diện đều hoàn hảo cực kỳ bền vững. C đạt cấu hình 8e, các H đạt cấu hình 2e."
    ]
  }
};

// ==========================================================
// RENDERING CONFIG
// ==========================================================
const CONFIG = {
  NUCLEUS_RADIUS: 28,
  SHELL_GAP: 32,
  ELECTRON_RADIUS: 7,
  BASE_SPEED: 0.02,
  SHARED_SPEED: 0.035,
  TRANSITION_DURATION: 3000, // ms for approach, overlap, sharing, stable
};

export default function App() {
  const [selectedMoleculeKey, setSelectedMoleculeKey] = useState<string>("H2");
  const [simState, setSimState] = useState<"ready" | "playing" | "paused" | "finished">("ready");
  const [phase, setPhase] = useState<number>(0); // 0: approach, 1: overlap, 2: sharing, 3: stable
  const [progress, setProgress] = useState<number>(0); // 0 to 100
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [showDebug, setShowDebug] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<{ id: number; text: string }[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  // Animation state references (to avoid re-running useEffect)
  const animStateRef = useRef({
    time: 0,
    phaseTimer: 0,
    sharingFactor: 0, // 0 to 1 during phase 2
    atoms: [] as { symbol: string; x: number; y: number; currentX: number; currentY: number }[],
    electrons: [] as { 
      atomIdx: number; 
      shellIdx: number; 
      angle: number; 
      radius: number; 
      isShared: boolean; 
      sharedWithAtomIdx: number; 
      bondIdx: number; 
      bondElectronIdx: number; // index in this bond's shared group
      color: string; 
      originalColor: string; 
    }[],
    backgroundParticles: [] as { x: number; y: number; size: number; speed: number; opacity: number }[],
  });

  const activeMolecule = MOLECULES[selectedMoleculeKey];

  // Helper to add toast notifications
  const triggerNotification = (text: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 2800);
  };

  // ==========================================================
  // INITIALIZE SIMULATION STATE FOR MOLECULE
  // ==========================================================
  const initializeSimulation = (moleculeKey: string) => {
    const mol = MOLECULES[moleculeKey];
    if (!mol) return;

    const animState = animStateRef.current;
    animState.time = 0;
    animState.phaseTimer = 0;
    animState.sharingFactor = 0;

    // Reset UI State
    setPhase(0);
    setProgress(0);
    setSimState("ready");

    // Initialize Atoms
    animState.atoms = mol.atoms.map(atom => ({
      symbol: atom.symbol,
      x: atom.x,
      y: atom.y,
      currentX: atom.x,
      currentY: atom.y,
    }));

    // Initialize Electrons
    animState.electrons = [];

    // Let's keep track of how many outer electrons we have assigned as shared for each atom
    const assignedSharedCount: Record<number, number> = {};
    mol.atoms.forEach((_, i) => {
      assignedSharedCount[i] = 0;
    });

    // Create a mapping of which atom shares what in which bond
    // We want each bond to take 'type' electrons from atom A and 'type' from atom B
    const sharedElectronMappings: Record<string, { bondIdx: number; eIdx: number }> = {};
    
    mol.bonds.forEach((bond, bondIdx) => {
      const atomA_idx = bond.a;
      const atomB_idx = bond.b;
      const bondType = bond.type;

      // Assign 'bondType' valence electrons from Atom A as shared in this bond
      for (let i = 0; i < bondType; i++) {
        const eIdxForAtomA = assignedSharedCount[atomA_idx]++;
        sharedElectronMappings[`${atomA_idx}_${eIdxForAtomA}`] = { bondIdx, eIdx: i * 2 };
      }
      // Assign 'bondType' valence electrons from Atom B as shared in this bond
      for (let i = 0; i < bondType; i++) {
        const eIdxForAtomB = assignedSharedCount[atomB_idx]++;
        sharedElectronMappings[`${atomB_idx}_${eIdxForAtomB}`] = { bondIdx, eIdx: i * 2 + 1 };
      }
    });

    // Now populate electrons for all atoms
    mol.atoms.forEach((atomConfig, atomIdx) => {
      const element = ELEMENT_DATABASE[atomConfig.symbol];
      if (!element) return;

      let radius = 42;
      element.shells.forEach((shellElectronCount, shellIdx) => {
        const isValence = shellIdx === element.shells.length - 1;

        for (let i = 0; i < shellElectronCount; i++) {
          let isShared = false;
          let sharedWithAtomIdx = -1;
          let bondIdx = -1;
          let bondElectronIdx = -1;

          if (isValence) {
            // Check if this electron was mapped to a shared bond
            const key = `${atomIdx}_${i}`;
            if (sharedElectronMappings[key] !== undefined) {
              isShared = true;
              bondIdx = sharedElectronMappings[key].bondIdx;
              bondElectronIdx = sharedElectronMappings[key].eIdx;
              // Determine which atom we are bonding with
              const bConf = mol.bonds[bondIdx];
              sharedWithAtomIdx = bConf.a === atomIdx ? bConf.b : bConf.a;
            }
          }

          // Initial spacing angle around the atom
          const angle = (Math.PI * 2 * i) / shellElectronCount;
          const color = isShared ? "#10B981" : element.color; // Emerald green or element color

          animState.electrons.push({
            atomIdx,
            shellIdx,
            angle,
            radius,
            isShared,
            sharedWithAtomIdx,
            bondIdx,
            bondElectronIdx,
            color,
            originalColor: color,
          });
        }
        radius += CONFIG.SHELL_GAP;
      });
    });

    // Initialize background floating particles if not already done
    if (animState.backgroundParticles.length === 0) {
      animState.backgroundParticles = Array.from({ length: 40 }, () => ({
        x: Math.random() * 800 - 400,
        y: Math.random() * 600 - 300,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.15 + 0.05,
        opacity: Math.random() * 0.4 + 0.1,
      }));
    }
  };

  // ==========================================================
  // MAIN ANIMATION LOOP (CANVAS)
  // ==========================================================
  const startLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      // Update calculations
      updateSimulation(dt);

      // Render Everything with logical (CSS) client dimensions
      renderSimulation(ctx, canvas.clientWidth || 800, canvas.clientHeight || 500);

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  // ==========================================================
  // PHYSICS & STATE UPDATES
  // ==========================================================
  const updateSimulation = (dtMs: number) => {
    const state = animStateRef.current;
    const dt = dtMs / 1000; // convert to seconds
    const speedMultiplier = 1.0;

    // Advance background floating particles
    state.backgroundParticles.forEach(p => {
      p.y -= p.speed * dt * 60;
      if (p.y < -350) {
        p.y = 350;
        p.x = Math.random() * 800 - 400;
      }
    });

    // Update orbit angles of all electrons
    state.electrons.forEach(e => {
      // Non-shared valence/inner electrons spin around their nucleus at base speed
      const speed = CONFIG.BASE_SPEED * speedMultiplier;
      e.angle += speed;
    });

    // Continuous time always increments to drive background animations, electron orbits and vibration
    state.time += dt;

    if (simState === "playing") {
      state.phaseTimer += dtMs;

      // Manage Simulation Phases
      const phaseDuration = 2800; // 2.8 seconds per phase
      const phaseProgress = Math.min(state.phaseTimer / phaseDuration, 1);

      if (phase === 0) {
        // Phase 0: Approach
        // Interpolate atom positions from initial coordinates to bonded coordinates
        const t = easeInOutCubic(phaseProgress);
        activeMolecule.atoms.forEach((atomConfig, idx) => {
          const atom = state.atoms[idx];
          if (atom) {
            atom.currentX = lerp(atomConfig.x, atomConfig.finalX, t);
            atom.currentY = lerp(atomConfig.y, atomConfig.finalY, t);
          }
        });

        // Set global progress bar (0% to 25%)
        setProgress(Math.floor(t * 25));

        if (phaseProgress >= 1) {
          setPhase(1);
          state.phaseTimer = 0;
          triggerNotification("Giai đoạn 2: Xen phủ orbital bắt đầu");
        }
      } else if (phase === 1) {
        // Phase 1: Overlap
        // At bonded coordinates, outer orbital circles begin to overlap/deform
        activeMolecule.atoms.forEach((atomConfig, idx) => {
          const atom = state.atoms[idx];
          if (atom) {
            atom.currentX = atomConfig.finalX;
            atom.currentY = atomConfig.finalY;
          }
        });

        // Set global progress (25% to 50%)
        setProgress(Math.floor(25 + phaseProgress * 25));

        if (phaseProgress >= 1) {
          setPhase(2);
          state.phaseTimer = 0;
          triggerNotification("Giai đoạn 3: Chia sẻ electron dùng chung");
        }
      } else if (phase === 2) {
        // Phase 2: Sharing
        // Shared electrons start to smoothly transition from local orbit to figure-eight
        state.sharingFactor = easeInOutCubic(phaseProgress);

        // Set global progress (50% to 85%)
        setProgress(Math.floor(50 + phaseProgress * 35));

        if (phaseProgress >= 1) {
          setPhase(3);
          state.phaseTimer = 0;
          setSimState("finished");
          triggerNotification("✔ Liên kết cộng hóa trị đã hình thành bền vững!");
        }
      }
    }

    if (phase === 3) {
      // Phase 3: Stable (Continuous vibration)
      state.sharingFactor = 1;
      setProgress(100);

      // Add gentle thermal vibration to bonded atoms
      const vibeTime = state.time * 4.5;
      activeMolecule.atoms.forEach((atomConfig, idx) => {
        const atom = state.atoms[idx];
        if (atom) {
          // Inner atoms vibrate less, outer atoms vibrate more
          const amplitude = 1.2;
          const offset = idx * Math.PI * 0.4;
          atom.currentX = atomConfig.finalX + Math.sin(vibeTime + offset) * amplitude;
          atom.currentY = atomConfig.finalY + Math.cos(vibeTime * 0.8 + offset) * amplitude * 0.8;
        }
      });
    }
  };

  // ==========================================================
  // RENDER DRAW LOOP (HTML5 CANVAS 2D)
  // ==========================================================
  const renderSimulation = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const state = animStateRef.current;
    
    // Clear canvas with a nice rich dark-to-light slate gradient
    const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height));
    bgGrad.addColorStop(0, "#F8FAFC"); // Very light off-white
    bgGrad.addColorStop(1, "#EFF6FF"); // Bright elegant sky-tint blue
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Grid System
    drawGrid(ctx, width, height);

    // Save context for responsive centering & scaling
    ctx.save();
    const scale = Math.min(width / 820, height / 580) * 0.95;
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);

    // 1. Draw background ambient floating particles
    state.backgroundParticles.forEach(p => {
      ctx.fillStyle = `rgba(59, 130, 246, ${p.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. Draw covalent bond beams (fades in as sharing increases)
    if (state.sharingFactor > 0.05) {
      activeMolecule.bonds.forEach((bond) => {
        const atomA = state.atoms[bond.a];
        const atomB = state.atoms[bond.b];
        if (atomA && atomB) {
          drawBondBeam(ctx, atomA.currentX, atomA.currentY, atomB.currentX, atomB.currentY, bond.type, state.sharingFactor);
        }
      });
    }

    // 3. Draw atom orbitals (outer shell overlaps)
    state.atoms.forEach((atom, atomIdx) => {
      const element = ELEMENT_DATABASE[atom.symbol];
      if (!element) return;

      let radius = 42;
      element.shells.forEach((shellElectronCount, shellIdx) => {
        const isValence = shellIdx === element.shells.length - 1;
        
        ctx.strokeStyle = isValence ? "rgba(59, 130, 246, 0.28)" : "rgba(148, 163, 184, 0.15)";
        ctx.lineWidth = isValence ? 1.8 : 1.2;
        ctx.setLineDash(isValence ? [5, 4] : []);

        if (isValence && phase >= 1) {
          // Draw overlapping valence orbit (slightly polarized towards bonds)
          drawPolarizedOrbit(ctx, atom.currentX, atom.currentY, radius, atomIdx, state.atoms, activeMolecule.bonds);
        } else {
          // Draw standard circular orbit path
          ctx.beginPath();
          ctx.arc(atom.currentX, atom.currentY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        radius += CONFIG.SHELL_GAP;
      });
    });

    // 4. Draw shared figure-eight pathways (semi-transparent guide lines)
    if (phase >= 1) {
      activeMolecule.bonds.forEach((bond) => {
        const atomA = state.atoms[bond.a];
        const atomB = state.atoms[bond.b];
        if (atomA && atomB) {
          ctx.save();
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.15 * state.sharingFactor})`; // Amber pathway
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          
          // Draw path for each shared bond (with 3D-like tilt projection)
          for (let i = 0; i < bond.type; i++) {
            let tilt = 0;
            if (bond.type === 2) {
              tilt = (i === 0 ? 35 : -35) * (Math.PI / 180);
            } else if (bond.type === 3) {
              tilt = (i === 0 ? 0 : i === 1 ? 50 : -50) * (Math.PI / 180);
            }
            drawFigureEightPath(ctx, atomA.currentX, atomA.currentY, atomB.currentX, atomB.currentY, tilt);
          }
          ctx.restore();
        }
      });
    }

    // 5. Draw electrons
    state.electrons.forEach(e => {
      const atom = state.atoms[e.atomIdx];
      if (!atom) return;

      let drawX = 0;
      let drawY = 0;

      // Position logic: Is this electron shared and currently in phase 2/3 (sharing state)?
      if (e.isShared && state.sharingFactor > 0) {
        const partner = state.atoms[e.sharedWithAtomIdx];
        if (partner) {
          const bond = activeMolecule.bonds[e.bondIdx];
          
          // Determine 3D tilt for this bond electron
          let tilt = 0;
          if (bond && bond.type === 2) {
            tilt = (e.bondElectronIdx < 2 ? 35 : -35) * (Math.PI / 180);
          } else if (bond && bond.type === 3) {
            const grp = Math.floor(e.bondElectronIdx / 2);
            tilt = (grp === 0 ? 0 : grp === 1 ? 50 : -50) * (Math.PI / 180);
          }

          // Calculate parametric shared coordinate on figure-eight
          // We space them perfectly along the path based on their bond electron index
          const offsetAngle = (e.bondElectronIdx % 2) * Math.PI;
          const paramT = state.time * CONFIG.SHARED_SPEED * 60 + offsetAngle;
          const sharedPos = getFigureEightPosition(
            atom.currentX, atom.currentY, 
            partner.currentX, partner.currentY, 
            paramT, tilt
          );

          // Calculate normal circular local orbit position
          const localR = 42 + (ELEMENT_DATABASE[atom.symbol].shells.length - 1) * CONFIG.SHELL_GAP;
          const localX = atom.currentX + Math.cos(e.angle) * localR;
          const localY = atom.currentY + Math.sin(e.angle) * localR;

          // Smoothly interpolate between localized orbit and shared figure-eight
          drawX = lerp(localX, sharedPos.x, state.sharingFactor);
          drawY = lerp(localY, sharedPos.y, state.sharingFactor);
        }
      } else {
        // Standard localized electron position
        const radius = 42 + e.shellIdx * CONFIG.SHELL_GAP;
        drawX = atom.currentX + Math.cos(e.angle) * radius;
        drawY = atom.currentY + Math.sin(e.angle) * radius;
      }

      // Draw electron circle with glow & streak trails
      drawElectronCore(ctx, drawX, drawY, e.isShared ? "#F59E0B" : e.color, e.isShared);
    });

    // 6. Draw Nuclei (Hạt nhân)
    state.atoms.forEach(atom => {
      drawNucleus(ctx, atom.currentX, atom.currentY, atom.symbol);
    });

    ctx.restore();
  };

  // ==========================================================
  // HELPER CANVAS DRAWING ROUTINES
  // ==========================================================
  
  // Draw Background Tech Grid
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = "rgba(59, 130, 246, 0.035)";
    ctx.lineWidth = 1;
    const size = 40;
    for (let x = 0; x < width; x += size) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += size) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  // 3D Spherical Nucleus
  const drawNucleus = (ctx: CanvasRenderingContext2D, x: number, y: number, symbol: string) => {
    const r = CONFIG.NUCLEUS_RADIUS;
    const element = ELEMENT_DATABASE[symbol];
    if (!element) return;

    ctx.save();
    
    // Draw outer diffuse glow
    ctx.shadowBlur = 18;
    ctx.shadowColor = element.color;

    // Draw 3D radial gradient sphere
    const radialGrad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    radialGrad.addColorStop(0, adjustColorBrightness(element.color, 45));  // Highlights
    radialGrad.addColorStop(0.5, element.color);                          // Midtones
    radialGrad.addColorStop(1, element.nucleusColor);                     // Shadows

    ctx.fillStyle = radialGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;

    // Outer border ring for high-contrast separation
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw label
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 15px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, x, y);

    ctx.restore();
  };

  // Draw polarized valence orbit (stretched/deformed towards partner nuclei)
  const drawPolarizedOrbit = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    baseRadius: number, 
    atomIdx: number, 
    allAtoms: { currentX: number; currentY: number }[],
    bonds: BondConfig[]
  ) => {
    // Find if this atom has any covalent bond partner
    const relevantBonds = bonds.filter(b => b.a === atomIdx || b.b === atomIdx);
    
    if (relevantBonds.length === 0) {
      // Draw standard circle
      ctx.beginPath();
      ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    ctx.beginPath();
    const totalPoints = 90;
    for (let i = 0; i <= totalPoints; i++) {
      const angle = (Math.PI * 2 * i) / totalPoints;
      
      // Calculate normal circular local point
      let rx = Math.cos(angle) * baseRadius;
      let ry = Math.sin(angle) * baseRadius;

      // Deform this point towards bonding partners to show orbital "Xen Phủ" polarization
      relevantBonds.forEach(bond => {
        const partnerIdx = bond.a === atomIdx ? bond.b : bond.a;
        const partner = allAtoms[partnerIdx];
        if (!partner) return;

        // Vector to partner
        const px = partner.currentX - x;
        const py = partner.currentY - y;
        const dist = Math.hypot(px, py);
        const bondAngle = Math.atan2(py, px);

        // How aligned is the current vertex angle with the bond axis?
        const alignment = Math.max(0, Math.cos(angle - bondAngle));
        
        // Displace the vertex outward along the bond axis
        // Max polarization when approach completes (distance gets small)
        const polarizationFactor = 0.35 * Math.min(1, 160 / dist) * Math.min(1, phase);
        const stretch = 1 + alignment * polarizationFactor;
        
        rx = Math.cos(angle) * baseRadius * stretch;
        ry = Math.sin(angle) * baseRadius * (stretch - alignment * polarizationFactor * 0.4);
      });

      if (i === 0) {
        ctx.moveTo(x + rx, y + ry);
      } else {
        ctx.lineTo(x + rx, y + ry);
      }
    }
    ctx.stroke();
  };

  // High-fidelity Electron with custom glow & charge sign
  const drawElectronCore = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, isShared: boolean) => {
    ctx.save();
    
    // Ambient Outer Glow
    ctx.shadowBlur = isShared ? 15 : 10;
    ctx.shadowColor = color;
    
    // Core circle
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, CONFIG.ELECTRON_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Core Highlight Spot
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Minus Sign "−" representation
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x - 3, y);
    ctx.lineTo(x + 3, y);
    ctx.stroke();

    ctx.restore();
  };

  // Dynamic shared electron covalent bond beams
  const drawBondBeam = (
    ctx: CanvasRenderingContext2D, 
    x1: number, 
    y1: number, 
    x2: number, 
    y2: number, 
    type: number, 
    factor: number
  ) => {
    ctx.save();
    
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const perpX = Math.cos(angle + Math.PI / 2);
    const perpY = Math.sin(angle + Math.PI / 2);
    
    // Neon electric glow effect
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#3B82F6";

    // Draw multi-line bond bridges
    for (let i = 0; i < type; i++) {
      // Space out lines symmetrically around bond axis
      const offset = (i - (type - 1) / 2) * 9;
      
      const startX = x1 + perpX * offset;
      const startY = y1 + perpY * offset;
      const endX = x2 + perpX * offset;
      const endY = y2 + perpY * offset;

      // Draw thick semi-transparent backing beam
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.12 * factor})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Draw bright active inner core beam
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.75 * factor})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Compute 3D Projected Figure-Eight parametric point
  const getFigureEightPosition = (
    x1: number, 
    y1: number, 
    x2: number, 
    y2: number, 
    t: number, 
    tiltRad: number
  ) => {
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const d = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1);

    // a controls total length spanning across both nuclei
    const a = d / 2 + 18; 
    // b controls width of each lobe
    const b = 38; 

    // Parametric coordinates of standard Lemniscate or 3D-tilted loop
    const localX = a * Math.sin(t);
    const localY = b * Math.sin(t) * Math.cos(t) * Math.cos(tiltRad);

    // Rotate and translate to world coordinates
    const worldX = midX + localX * Math.cos(angle) - localY * Math.sin(angle);
    const worldY = midY + localX * Math.sin(angle) + localY * Math.cos(angle);

    return { x: worldX, y: worldY };
  };

  // Draw visual pathway guide for Figure-Eight
  const drawFigureEightPath = (
    ctx: CanvasRenderingContext2D, 
    x1: number, 
    y1: number, 
    x2: number, 
    y2: number, 
    tiltRad: number
  ) => {
    ctx.beginPath();
    const totalPoints = 120;
    for (let i = 0; i <= totalPoints; i++) {
      const t = (Math.PI * 2 * i) / totalPoints;
      const pos = getFigureEightPosition(x1, y1, x2, y2, t, tiltRad);
      if (i === 0) {
        ctx.moveTo(pos.x, pos.y);
      } else {
        ctx.lineTo(pos.x, pos.y);
      }
    }
    ctx.stroke();
  };

  // ==========================================================
  // PLAYBACK / INTERACTION HANDLERS
  // ==========================================================
  const handlePlay = () => {
    if (simState === "finished") {
      // Auto reset before playing again
      initializeSimulation(selectedMoleculeKey);
    }
    setSimState("playing");
    triggerNotification("▶ Bắt đầu mô phỏng hình thành liên kết");
  };

  const handlePause = () => {
    setSimState("paused");
    triggerNotification("⏸ Đã tạm dừng hoạt ảnh");
  };

  const handleReset = () => {
    initializeSimulation(selectedMoleculeKey);
    triggerNotification("⏹ Khởi động lại mô phỏng");
  };

  const handleStep = () => {
    setSimState("paused");
    const nextPhase = (phase + 1) % 4;
    setPhase(nextPhase);
    
    const animState = animStateRef.current;
    animState.phaseTimer = 0;
    
    // Map discrete states instantly
    if (nextPhase === 0) {
      animState.sharingFactor = 0;
      setProgress(0);
      activeMolecule.atoms.forEach((atomConfig, idx) => {
        const atom = animState.atoms[idx];
        if (atom) {
          atom.currentX = atomConfig.x;
          atom.currentY = atomConfig.y;
        }
      });
      triggerNotification("Chuyển tới: Tiến lại gần");
    } else if (nextPhase === 1) {
      animState.sharingFactor = 0;
      setProgress(25);
      activeMolecule.atoms.forEach((atomConfig, idx) => {
        const atom = animState.atoms[idx];
        if (atom) {
          atom.currentX = atomConfig.finalX;
          atom.currentY = atomConfig.finalY;
        }
      });
      triggerNotification("Chuyển tới: Xen phủ orbital");
    } else if (nextPhase === 2) {
      animState.sharingFactor = 0.5;
      setProgress(50);
      activeMolecule.atoms.forEach((atomConfig, idx) => {
        const atom = animState.atoms[idx];
        if (atom) {
          atom.currentX = atomConfig.finalX;
          atom.currentY = atomConfig.finalY;
        }
      });
      triggerNotification("Chuyển tới: Chia sẻ electron");
    } else if (nextPhase === 3) {
      animState.sharingFactor = 1;
      setProgress(100);
      activeMolecule.atoms.forEach((atomConfig, idx) => {
        const atom = animState.atoms[idx];
        if (atom) {
          atom.currentX = atomConfig.finalX;
          atom.currentY = atomConfig.finalY;
        }
      });
      triggerNotification("Chuyển tới: Liên kết bền vững");
    }
  };

  const handleFullscreen = () => {
    const el = document.getElementById("simulation-workspace-container");
    if (el) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
        triggerNotification("Thoát chế độ toàn màn hình");
      } else {
        el.requestFullscreen();
        triggerNotification("Chế độ toàn màn hình kích hoạt");
      }
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (simState === "playing") handlePause();
        else handlePlay();
      } else if (e.code === "KeyR") {
        handleReset();
      } else if (e.code === "ArrowRight") {
        handleStep();
      } else if (e.code === "KeyF") {
        handleFullscreen();
      } else if (e.code === "KeyD") {
        setShowDebug(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [simState, phase, selectedMoleculeKey]);

  // Initialize when selected molecule changes
  useEffect(() => {
    initializeSimulation(selectedMoleculeKey);
  }, [selectedMoleculeKey]);

  // Handle Resize and Dynamic Canvas Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeAndRedraw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.parentElement?.getBoundingClientRect();
      const width = rect?.width || 800;
      const height = rect?.height || 500;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        renderSimulation(ctx, width, height);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeAndRedraw();
    });
    
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Trigger initial load
    resizeAndRedraw();

    // Start requestAnimationFrame Loop
    startLoop();

    return () => {
      resizeObserver.disconnect();
      stopLoop();
    };
  }, [selectedMoleculeKey, simState, phase]);

  // ==========================================================
  // MATH & CONVERSION HELPERS
  // ==========================================================
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const adjustColorBrightness = (hex: string, percent: number): string => {
    const num = parseInt(hex.replace("#", ""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 0 ? 0 : R : 255) * 0x10000 + (G < 255 ? G < 0 ? 0 : G : 255) * 0x100 + (B < 255 ? B < 0 ? 0 : B : 255)).toString(16).slice(1);
  };

  // Render unique atomic profiles
  const renderAtomicDetails = () => {
    // Get unique symbols in this molecule
    const uniqueSymbols = Array.from(new Set(activeMolecule.atoms.map(a => a.symbol)));
    return uniqueSymbols.map(sym => {
      const data = ELEMENT_DATABASE[sym];
      if (!data) return null;
      return (
        <div key={sym} className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 text-xs text-slate-700 flex flex-col gap-1.5 font-mono">
          <div className="flex justify-between items-center pb-1 border-b border-blue-100/30">
            <span className="font-bold text-blue-600 text-sm font-display flex items-center gap-1">
              <AtomIcon className="w-4 h-4 text-blue-500 animate-spin-slow" />
              Nguyên tử: {data.nameVi} ({data.symbol})
            </span>
            <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">Z = {data.atomicNumber}</span>
          </div>
          <div className="grid grid-cols-2 gap-y-1 gap-x-3 pt-1">
            <div className="flex justify-between"><span className="text-slate-400 font-sans">Nguyên tử lượng:</span><span className="font-semibold text-slate-800">{data.atomicMass}</span></div>
            <div className="flex justify-between"><span className="text-slate-400 font-sans">Proton:</span><span className="font-semibold text-slate-800">{data.protons}</span></div>
            <div className="flex justify-between"><span className="text-slate-400 font-sans">Nơtron:</span><span className="font-semibold text-slate-800">{data.neutrons}</span></div>
            <div className="flex justify-between"><span className="text-slate-400 font-sans">Electron:</span><span className="font-semibold text-slate-800">{data.electrons}</span></div>
            <div className="flex justify-between col-span-2 mt-1 pt-1 border-t border-dashed border-blue-100/40">
              <span className="text-slate-400 font-sans">Cấu hình electron vỏ:</span>
              <span className="font-bold text-blue-700">{data.shells.join(" • ")}</span>
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 overflow-hidden font-sans select-none antialiased text-slate-800">
      
      {/* Floating Notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className="glass-panel text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-blue-100/40 text-blue-900 bg-white/80 animate-fade-right flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            {n.text}
          </div>
        ))}
      </div>

      {/* TOP NAVBAR */}
      <header className="h-[72px] m-3 mb-1.5 rounded-2xl glass-panel flex items-center justify-between px-6 border border-white/50 animate-fade-down z-20">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-500 to-indigo-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-500/20">
            <FlaskConical className="w-5 h-5 animate-pulse" id="logo-icon" />
          </div>
          <div>
            <h1 className="font-display font-bold text-slate-800 text-lg leading-tight tracking-tight flex items-center gap-1.5">
              Interactive Chemistry Simulator
              <span className="text-[11px] bg-blue-100 text-blue-800 font-mono font-bold px-1.5 py-0.5 rounded-md">V2.0</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Mô phỏng liên kết cộng hóa trị</p>
          </div>
        </div>

        {/* Dropdown Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline-block">Chọn phân tử:</span>
          <select 
            id="moleculeSelect"
            value={selectedMoleculeKey} 
            onChange={(e) => {
              setSelectedMoleculeKey(e.target.value);
              initializeSimulation(e.target.value);
              triggerNotification(`Đã chuyển sang mô phỏng: ${MOLECULES[e.target.value].nameVi}`);
            }}
            className="bg-white/80 border border-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer outline-none transition-all hover:bg-white hover:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            title="Chọn phân tử mô phỏng"
          >
            <option value="H2">H₂ — Hydrogen (Hiđrô)</option>
            <option value="O2">O₂ — Oxygen (Ôxy)</option>
            <option value="N2">N₂ — Nitrogen (Nitơ)</option>
            <option value="Cl2">Cl₂ — Chlorine (Clo)</option>
            <option value="NH3">NH₃ — Ammonia (Amôniắc)</option>
            <option value="H2O">H₂O — Water (Nước)</option>
            <option value="CO2">CO₂ — Carbon Dioxide (Cacbonic)</option>
            <option value="H2S">H₂S — Hydrogen Sulfide (Hiđrô Sunfua)</option>
            <option value="CH4">CH₄ — Methane (Mêtan)</option>
          </select>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div id="simulation-workspace-container" className="flex-1 flex p-3 pt-1.5 gap-4 overflow-hidden h-[calc(100vh-100px)]">
        
        {/* LEFT TOOLBAR */}
        <aside className="w-20 sm:w-24 glass-panel rounded-2xl flex flex-col py-4 px-2 items-center gap-3 border border-white/50 animate-fade-left z-10 shrink-0">
          <button 
            id="playBtn"
            onClick={handlePlay}
            disabled={simState === "playing"}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
              simState === "playing" 
              ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
              : "bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600 border border-slate-200/40 shadow-sm"
            }`}
            title="Bắt đầu chạy hoạt ảnh"
          >
            <Play className={`w-5 h-5 ${simState === "playing" ? "text-slate-300" : "text-blue-500"}`} />
            <span className="text-[10px] font-bold">Chạy</span>
          </button>

          <button 
            id="pauseBtn"
            onClick={handlePause}
            disabled={simState !== "playing"}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
              simState !== "playing" 
              ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
              : "bg-white text-slate-700 hover:bg-amber-50 hover:text-amber-600 border border-slate-200/40 shadow-sm"
            }`}
            title="Tạm dừng hoạt ảnh"
          >
            <Pause className={`w-5 h-5 ${simState !== "playing" ? "text-slate-300" : "text-amber-500"}`} />
            <span className="text-[10px] font-bold">Tạm dừng</span>
          </button>

          <button 
            id="resetBtn"
            onClick={handleReset}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/40 shadow-sm rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all"
            title="Khởi động lại từ đầu"
          >
            <RotateCcw className="w-5 h-5 text-red-500" />
            <span className="text-[10px] font-bold">Đặt lại</span>
          </button>

          <button 
            id="stepBtn"
            onClick={handleStep}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/40 shadow-sm rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all"
            title="Từng bước hoạt ảnh"
          >
            <ChevronRight className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] font-bold">Bước</span>
          </button>

          <div className="w-8 h-[1px] bg-slate-200 my-1" />

          <button 
            id="fullscreenBtn"
            onClick={handleFullscreen}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/40 shadow-sm rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all"
            title="Phóng to toàn màn hình"
          >
            <Maximize className="w-5 h-5 text-emerald-500" />
            <span className="text-[10px] font-bold">Toàn màn</span>
          </button>

          <button 
            id="helpBtn"
            onClick={() => setShowHelp(true)}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/40 shadow-sm rounded-xl flex flex-col justify-center items-center gap-1 cursor-pointer transition-all"
            title="Hướng dẫn sử dụng"
          >
            <HelpCircle className="w-5 h-5 text-teal-500" />
            <span className="text-[10px] font-bold">Trợ giúp</span>
          </button>
        </aside>

        {/* CENTER STAGE AREA */}
        <main className="flex-1 bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-200/50 flex flex-col relative">
          
          {/* Simulation HTML5 Canvas */}
          <div className="flex-1 w-full h-full relative" id="canvas-container">
            <canvas 
              ref={canvasRef} 
              className="absolute inset-0 w-full h-full block" 
            />

            {/* Float badges for active simulation info */}
            <div className="absolute top-4 left-4 flex gap-2 pointer-events-none">
              <span className="bg-blue-600/90 text-white font-display text-xs font-bold py-1.5 px-3 rounded-full shadow-md backdrop-blur-sm">
                {activeMolecule.nameVi}
              </span>
              <span className="bg-slate-800/80 text-white text-[11px] font-mono py-1.5 px-3 rounded-full shadow-md backdrop-blur-sm">
                Công thức: <b className="text-yellow-400 font-sans">{activeMolecule.formula}</b>
              </span>
            </div>

            {/* Debug panel */}
            {showDebug && (
              <div className="absolute top-4 right-4 bg-slate-900/95 text-green-400 text-[10px] font-mono p-3 rounded-xl shadow-lg border border-slate-800 max-w-xs pointer-events-none">
                <div className="font-bold border-b border-slate-700 pb-1 mb-1">🔍 DEBUG MONITOR</div>
                <div>Phân tử: {selectedMoleculeKey}</div>
                <div>Trạng thái: {simState.toUpperCase()}</div>
                <div>Giai đoạn: {phase} (P{phase})</div>
                <div>Thử chia sẻ: {animStateRef.current.sharingFactor.toFixed(3)}</div>
                <div>Số lượng e: {animStateRef.current.electrons.length}</div>
                <div>Kích thước hạt nhân: {CONFIG.NUCLEUS_RADIUS}px</div>
              </div>
            )}
          </div>

          {/* PROGRESS PANEL BAR (Fades nicely inside canvas footer) */}
          <div className="p-4 bg-white/70 backdrop-blur-md border-t border-slate-100 flex flex-col gap-2 z-10">
            <div className="flex justify-between items-center text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5 text-blue-600 uppercase tracking-wider text-[10px]">
                <Cpu className="w-3.5 h-3.5 animate-spin-slow" />
                Tiến trình mô phỏng
              </span>
              <span id="progressValue" className="font-mono bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md text-[11px]">
                {progress}%
              </span>
            </div>
            
            <div className="w-full h-2 rounded-full bg-blue-100/50 overflow-hidden relative">
              {/* Discrete indicator markers at 25%, 50%, 85% */}
              <div className="absolute left-[25%] top-0 w-[2px] h-full bg-white/60 z-10" />
              <div className="absolute left-[50%] top-0 w-[2px] h-full bg-white/60 z-10" />
              <div className="absolute left-[85%] top-0 w-[2px] h-full bg-white/60 z-10" />

              <div 
                id="progressFill"
                style={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300 shadow-inner" 
              />
            </div>

            {/* Custom phase indicators */}
            <div className="grid grid-cols-4 gap-1 text-[9px] font-bold text-center mt-0.5 uppercase tracking-wide">
              <span className={`${phase >= 0 ? "text-blue-600 font-extrabold" : "text-slate-400"}`}>1. Tiếp cận</span>
              <span className={`${phase >= 1 ? "text-blue-600 font-extrabold" : "text-slate-400"}`}>2. Xen phủ</span>
              <span className={`${phase >= 2 ? "text-blue-600 font-extrabold" : "text-slate-400"}`}>3. Chia sẻ e</span>
              <span className={`${phase >= 3 ? "text-emerald-600 font-extrabold animate-pulse" : "text-slate-400"}`}>4. Hoàn tất</span>
            </div>
          </div>
        </main>

        {/* RIGHT INFO / SCIENTIFIC DATA PANEL */}
        <aside className="w-80 glass-panel rounded-2xl flex flex-col p-4 gap-4 overflow-y-auto border border-white/50 animate-fade-right z-10 shrink-0 hidden lg:flex">
          
          {/* Card 1: Simulation Header */}
          <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col gap-2">
            <h2 id="simName" className="text-sm font-display font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <FlaskConical className="w-4 h-4 text-blue-500 shrink-0" />
              Đặc tính phân tử
            </h2>
            <div className="text-xs text-slate-600 flex flex-col gap-2 mt-1">
              <div className="flex justify-between border-b border-dashed border-slate-100 pb-1">
                <span>IUPAC Name:</span>
                <span className="font-bold text-slate-800 font-mono">{activeMolecule.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-100 pb-1">
                <span>Kiểu liên kết:</span>
                <span className="font-bold text-blue-600">Liên kết cộng hóa trị</span>
              </div>
              <div className="flex justify-between">
                <span>Bản chất:</span>
                <span className="font-bold text-indigo-600">
                  {selectedMoleculeKey === "H2" || selectedMoleculeKey === "O2" || selectedMoleculeKey === "N2" || selectedMoleculeKey === "Cl2" 
                    ? "Không cực (Phi kim đồng chất)" 
                    : "Cộng hóa trị phân cực"}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Valence Electron Structures */}
          <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col gap-2">
            <h2 className="text-sm font-display font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <CircleDot className="w-4 h-4 text-emerald-500 shrink-0" />
              Electron lớp ngoài cùng
            </h2>
            <p id="valenceInfo" className="text-xs text-slate-600 leading-relaxed font-sans pt-1">
              {activeMolecule.valenceInfo}
            </p>
          </div>

          {/* Card 3: Dynamic Atomic info */}
          <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col gap-2">
            <h2 className="text-sm font-display font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Info className="w-4 h-4 text-indigo-500 shrink-0" />
              Dữ liệu nguyên tố
            </h2>
            <div id="atomInfo" className="flex flex-col gap-2.5 pt-1">
              {renderAtomicDetails()}
            </div>
          </div>

          {/* Card 4: Dynamic Vietnamese Explanation */}
          <div className="p-4 bg-amber-50/70 border border-amber-200/50 rounded-xl shadow-sm flex-col gap-2 flex-1 flex">
            <h2 className="text-sm font-display font-bold text-amber-800 flex items-center gap-2 border-b border-amber-100 pb-2">
              <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
              Diễn giải khoa học
            </h2>
            <div id="explanation" className="text-xs text-amber-900 leading-relaxed font-sans flex-1 flex flex-col justify-center font-medium">
              {activeMolecule.explanations[phase] || "Đang chuẩn bị mô phỏng..."}
            </div>
          </div>
        </aside>
      </div>

      {/* FOOTER */}
      <footer className="h-10 m-3 mt-0 rounded-xl glass-panel flex items-center justify-center font-mono text-[10px] tracking-widest text-slate-400 font-bold border border-white/50 z-20">
        © 2026 IMPHUONGANH • INTERACTIVE COVALENT SIMULATOR • DEV BY GOOGLE AI STUDIO
      </footer>

      {/* DETAILED INTERACTIVE HELP MODAL */}
      {showHelp && (
        <div id="modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="modal-content glass-panel max-w-lg w-full p-8 rounded-3xl border border-white/60 shadow-2xl flex flex-col gap-6 animate-fade-down bg-white/90">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FlaskConical className="w-6 h-6 text-blue-500" />
              <h2 className="font-display font-bold text-xl text-slate-800">Hướng Dẫn Mô Phỏng</h2>
            </div>

            <div className="text-xs text-slate-600 flex flex-col gap-4">
              <p className="leading-relaxed">
                Chào mừng bạn đến với <b>Interactive Chemistry Simulation</b>. Đây là mô phỏng 3D-like có chiều sâu thể hiện sinh động quá trình hình thành liên kết cộng hóa trị:
              </p>
              
              <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span><b>Chọn Phân tử</b> ở thanh tiêu đề trên cùng để bắt đầu một nguyên tố mới.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>Nhấn <b>Chạy (Play)</b> để xem quá trình diễn tiến tự động mượt mà.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>Nhấn <b>Bước (Step)</b> để chuyển nhanh qua từng giai đoạn của liên kết.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <span>Nhấn <b>Đặt lại (Reset)</b> để kéo các nguyên tử về khoảng cách xa nhau ban đầu.</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-bold text-slate-700">Phím tắt nhanh bàn phím:</span>
                <div className="grid grid-cols-2 gap-2 mt-1.5 font-mono text-[10px]">
                  <div className="flex justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-400">Chạy / Tạm dừng:</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-extrabold">Space</span>
                  </div>
                  <div className="flex justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-400">Đặt lại:</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-extrabold">R</span>
                  </div>
                  <div className="flex justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-400">Bước tiếp theo:</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-extrabold">→</span>
                  </div>
                  <div className="flex justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-400">Bật Debug:</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-extrabold">D</span>
                  </div>
                </div>
              </div>
            </div>

            <button 
              id="closeModal"
              onClick={() => setShowHelp(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-2xl cursor-pointer shadow-md shadow-blue-500/10 transition-all text-xs"
            >
              Đóng và trải nghiệm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
