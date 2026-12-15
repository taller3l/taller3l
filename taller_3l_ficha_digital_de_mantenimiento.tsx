import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Home,
  CalendarPlus,
  Car,
  Lock,
  Search,
  Wrench,
  Truck,
  Building2,
  ChevronRight,
  ChevronDown,
  Calendar,
  Gauge,
  Droplets,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MessageCircle,
  Plus,
  QrCode,
  Settings,
  LogOut,
  ArrowLeft,
  Upload,
  Printer,
  Trash2,
  User,
  Phone,
  FileText,
  Sparkles,
  Check,
  X,
  Share2,
  ShieldCheck,
  MapPin,
  Navigation,
  Bell,
  Camera,
  Mail,
  Award,
  ClipboardList,
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE FIREBASE (Inicialización fuera del componente)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'taller-3l-puriscal';

// ============================================================================
// CONSTANTES Y DATOS DE EJEMPLO
// ============================================================================
const DEFAULT_SETTINGS = {
  workshopName: 'Taller 3L',
  whatsappNumber: '50684469421',
  email: 'taller3lluisloria@gmail.com',
  location: 'Puriscal, Costa Rica',
  adminPin: '1234',
};

const BOOKING_SERVICES = [
  'Cambio de Aceite',
  'Pastillas de Freno',
  'Escaneo / Diagnóstico',
  'Aire Acondicionado',
  'Cambio de Refrigerante',
  'Líquido de Frenos',
  'Revisión General',
];

const FILTER_OPTIONS = [
  'Filtro de Aceite',
  'Filtro de Aire',
  'Filtro de Cabina',
  'Filtro de Combustible',
];

const OTHER_SERVICES_OPTIONS = [
  'Pastillas de Freno',
  'Líquido de Frenos',
  'Cambio de Refrigerante',
  'Aire Acondicionado (A/C)',
  'Escaneo / Diagnóstico Electrónico',
  'Osciloscopio / Sensores',
  'Sistema Diésel / Inyección',
  'Revisión Híbrido',
];

const CAR_PLACEHOLDER_VW =
  'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80';
const CAR_PLACEHOLDER_SUV =
  'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80';

const SAMPLE_VEHICLES = [
  {
    plate: 'ABC-123',
    brandModel: 'VOLKSWAGEN GOL TREND',
    year: '2016',
    clientName: 'Carlos Méndez',
    clientPhone: '50688881111',
    photoUrl: CAR_PLACEHOLDER_VW,
    createdAt: new Date().toISOString(),
    services: [
      {
        id: 'srv-vw-2',
        modality: 'Unidad Móvil',
        date: '2026-11-28',
        mileage: 45200,
        nextServiceDate: '2027-05-28',
        nextServiceMileage: 55200,
        oilChanged: true,
        oilDetail: 'Petro-Canada Supreme Synthetic 5W-30',
        filters: ['Filtro de Aceite', 'Filtro de Aire'],
        otherServices: ['Escaneo / Diagnóstico Electrónico', 'Cambio de Refrigerante'],
        findings:
          'Pastillas de freno delanteras al 35% de vida útil. Se recomienda programar cambio en los próximos 3,000 km.',
        notes:
          'Servicio exprés realizado a domicilio en Santiago de Puriscal. Sin códigos de falla en escáner.',
        evidencePhotos: [],
      },
      {
        id: 'srv-vw-1',
        modality: 'Taller Fijo',
        date: '2026-05-15',
        mileage: 35800,
        nextServiceDate: '2026-11-15',
        nextServiceMileage: 45800,
        oilChanged: true,
        oilDetail: 'Petro-Canada 5W-30 Sintético',
        filters: ['Filtro de Aceite', 'Filtro de Cabina'],
        otherServices: ['Aire Acondicionado (A/C)'],
        findings: '',
        notes: 'Mantenimiento preventivo y recarga de A/C completados en Taller 3L.',
        evidencePhotos: [],
      },
    ],
  },
  {
    plate: 'XYZ-789',
    brandModel: 'TOYOTA RAV4',
    year: '2020',
    clientName: 'Laura Jiménez',
    clientPhone: '50688882222',
    photoUrl: CAR_PLACEHOLDER_SUV,
    createdAt: new Date(Date.now() - 10000).toISOString(),
    services: [
      {
        id: 'srv-toy-1',
        modality: 'Taller Fijo',
        date: '2026-06-20',
        mileage: 68400,
        nextServiceDate: '2026-12-22',
        nextServiceMileage: 78400,
        oilChanged: true,
        oilDetail: 'Petro-Canada 0W-20 Sintético',
        filters: ['Filtro de Aceite', 'Filtro de Aire', 'Filtro de Cabina'],
        otherServices: ['Pastillas de Freno', 'Líquido de Frenos'],
        findings:
          'Batería al 55% de capacidad de arranque. Revisar carga en el próximo servicio.',
        notes: 'Cambio de pastillas delanteras GRC y purgado con líquido Würth DOT 4.',
        evidencePhotos: [],
      },
    ],
  },
];

const SAMPLE_APPOINTMENTS = [
  {
    modality: 'Unidad Móvil',
    services: ['Cambio de Aceite', 'Escaneo / Diagnóstico'],
    plate: 'BSW-708',
    brandModel: 'Hyundai Tucson',
    year: '2019',
    mileage: '82000',
    clientName: 'Andrés Salazar',
    clientPhone: '50687773344',
    address: 'Santiago de Puriscal, 200m norte de la Iglesia Católica, casa portón gris',
    lat: 9.8472,
    lng: -84.3143,
    date: '2026-12-16',
    timeSlot: 'Mañana',
    status: 'Pendiente',
    createdAt: new Date().toISOString(),
  },
  {
    modality: 'Taller Fijo',
    services: ['Pastillas de Freno', 'Líquido de Frenos', 'Aire Acondicionado'],
    plate: 'MJK-412',
    brandModel: 'Mitsubishi L200 Diésel',
    year: '2021',
    mileage: '95400',
    clientName: 'Roberto Vargas',
    clientPhone: '50686669988',
    address: '',
    lat: null,
    lng: null,
    date: '2026-12-17',
    timeSlot: 'Tarde',
    status: 'Confirmada',
    createdAt: new Date(Date.now() - 5000).toISOString(),
  },
];

// ============================================================================
// UTILIDADES
// ============================================================================
const normalizePlateDisplay = (plate) => (plate || '').trim().toUpperCase();
const normalizePlateKey = (plate) =>
  (plate || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

const formatNumber = (num) => {
  if (num === null || num === undefined || num === '') return '0';
  return Number(num).toLocaleString('es-CR');
};

const formatDateES = (dateStr) => {
  if (!dateStr) return 'Sin fecha';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

/**
 * Calcula el estado del próximo servicio (Al día / Próximo <= 15 días / Vencido)
 */
const getServiceStatus = (nextServiceDate) => {
  if (!nextServiceDate) {
    return {
      label: 'Sin programar',
      colorClass: 'text-slate-400',
      bgClass: 'bg-slate-800/60',
      borderClass: 'border-slate-700',
      statusKey: 'none',
      diffDays: null,
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${nextServiceDate}T00:00:00`);
  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: 'Vencido',
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500/15',
      borderClass: 'border-rose-500/40',
      statusKey: 'overdue',
      diffDays,
    };
  }
  if (diffDays <= 15) {
    return {
      label: 'Próximo',
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500/15',
      borderClass: 'border-amber-500/40',
      statusKey: 'soon',
      diffDays,
    };
  }
  return {
    label: 'Al día',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/40',
    statusKey: 'ok',
    diffDays,
  };
};

/**
 * Comprime una imagen en canvas a JPEG liviano para guardar en Firestore
 */
const compressImageToBase64 = (file, maxWidth = 720, quality = 0.65) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error leyendo el archivo'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

const buildVehicleShareUrl = (plate) => {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('placa', normalizePlateDisplay(plate));
    return url.toString();
  } catch {
    return `?placa=${encodeURIComponent(normalizePlateDisplay(plate))}`;
  }
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Colecciones Firestore
  const [vehicles, setVehicles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Navegación principal: 'home' | 'booking' | 'vehicle' | 'admin'
  const [activeTab, setActiveTab] = useState('home');

  // Vista Mi Vehículo
  const [plateSearch, setPlateSearch] = useState('');
  const [selectedClientPlate, setSelectedClientPlate] = useState(null);
  const [clientNotFound, setClientNotFound] = useState(false);

  // Vista Panel Taller
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [adminSubTab, setAdminSubTab] = useState('agenda'); // 'agenda' | 'vehicles' | 'reminders' | 'settings'
  const [adminSearch, setAdminSearch] = useState('');
  const [selectedAdminVehicleId, setSelectedAdminVehicleId] = useState(null);

  // Modales globales
  const [showNewVehicleModal, setShowNewVehicleModal] = useState(false);
  const [showNewServiceModal, setShowNewServiceModal] = useState(false);
  const [qrVehicle, setQrVehicle] = useState(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null); // { type: 'vehicle'|'appointment', item }
  const [lightboxImage, setLightboxImage] = useState(null);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 1. AUTENTICACIÓN FIREBASE (Regla 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error en autenticación:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // 2. SUSCRIPCIONES FIRESTORE (Reglas 1 y 2)
  useEffect(() => {
    if (!user) return;

    const vehiclesRef = collection(db, 'artifacts', appId, 'public', 'data', 'vehicles');
    const appointmentsRef = collection(db, 'artifacts', appId, 'public', 'data', 'appointments');
    const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'workshop');

    const unsubVehicles = onSnapshot(
      vehiclesRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setVehicles(list);
        setLoadingData(false);
      },
      (err) => {
        console.error('Error vehículos:', err);
        setLoadingData(false);
      }
    );

    const unsubAppointments = onSnapshot(
      appointmentsRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setAppointments(list);
      },
      (err) => console.error('Error citas:', err)
    );

    const unsubSettings = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...docSnap.data() });
        }
      },
      (err) => console.error('Error configuración:', err)
    );

    return () => {
      unsubVehicles();
      unsubAppointments();
      unsubSettings();
    };
  }, [user]);

  // 3. LECTURA AUTOMÁTICA DE ?placa=XXX EN URL
  useEffect(() => {
    if (loadingData) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlPlate = params.get('placa');
      if (urlPlate) {
        const key = normalizePlateKey(urlPlate);
        setPlateSearch(normalizePlateDisplay(urlPlate));
        const found = vehicles.find((v) => normalizePlateKey(v.plate) === key);
        if (found) {
          setSelectedClientPlate(found.plate);
          setActiveTab('vehicle');
          setClientNotFound(false);
        }
      }
    } catch {
      // Ignorar si no aplica
    }
  }, [loadingData, vehicles]);

  // CARGAR DATOS DE EJEMPLO
  const handleSeedDemoData = async () => {
    if (!user) return;
    try {
      const vehiclesRef = collection(db, 'artifacts', appId, 'public', 'data', 'vehicles');
      for (const v of SAMPLE_VEHICLES) {
        const exists = vehicles.some(
          (item) => normalizePlateKey(item.plate) === normalizePlateKey(v.plate)
        );
        if (!exists) {
          await addDoc(vehiclesRef, v);
        }
      }

      const appointmentsRef = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'appointments'
      );
      if (appointments.length === 0) {
        for (const a of SAMPLE_APPOINTMENTS) {
          await addDoc(appointmentsRef, a);
        }
      }

      showToast('Datos de ejemplo cargados (vehículos y citas)');
    } catch (err) {
      console.error(err);
      showToast('Error al cargar los datos de ejemplo', 'error');
    }
  };

  // Vehículos seleccionados
  const currentClientVehicle = useMemo(() => {
    if (!selectedClientPlate) return null;
    const key = normalizePlateKey(selectedClientPlate);
    return vehicles.find((v) => normalizePlateKey(v.plate) === key);
  }, [vehicles, selectedClientPlate]);

  const currentAdminVehicle = useMemo(() => {
    if (!selectedAdminVehicleId) return null;
    return vehicles.find((v) => v.id === selectedAdminVehicleId);
  }, [vehicles, selectedAdminVehicleId]);

  // Contadores útiles
  const pendingAppointmentsCount = useMemo(
    () => appointments.filter((a) => a.status === 'Pendiente').length,
    [appointments]
  );

  // Búsqueda Cliente por placa
  const handleClientSearchSubmit = (e) => {
    e.preventDefault();
    const key = normalizePlateKey(plateSearch);
    if (!key) return;
    const found = vehicles.find((v) => normalizePlateKey(v.plate) === key);
    if (found) {
      setSelectedClientPlate(found.plate);
      setClientNotFound(false);
    } else {
      setSelectedClientPlate(null);
      setClientNotFound(true);
    }
  };

  // Validación PIN Admin
  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(settings.adminPin || '1234')) {
      setIsAdminUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('PIN incorrecto. Intenta nuevamente.');
    }
  };

  // Eliminar vehículo o cita
  const handleConfirmDelete = async () => {
    if (!user || !confirmDeleteItem) return;
    try {
      const col = confirmDeleteItem.type === 'vehicle' ? 'vehicles' : 'appointments';
      await deleteDoc(
        doc(db, 'artifacts', appId, 'public', 'data', col, confirmDeleteItem.item.id)
      );
      if (
        confirmDeleteItem.type === 'vehicle' &&
        selectedAdminVehicleId === confirmDeleteItem.item.id
      ) {
        setSelectedAdminVehicleId(null);
      }
      setConfirmDeleteItem(null);
      showToast(
        confirmDeleteItem.type === 'vehicle' ? 'Vehículo eliminado' : 'Cita eliminada'
      );
    } catch (err) {
      console.error(err);
      showToast('Error al eliminar', 'error');
    }
  };

  // Actualizar estado de cita
  const handleUpdateAppointmentStatus = async (appointmentId, newStatus) => {
    if (!user) return;
    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'appointments', appointmentId);
      await updateDoc(ref, { status: newStatus });
      showToast(`Cita marcada como ${newStatus}`);
    } catch (err) {
      console.error(err);
      showToast('Error al actualizar cita', 'error');
    }
  };

  // Guardar configuración
  const handleSaveSettings = async (newSettings) => {
    if (!user) return;
    try {
      const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'workshop');
      await setDoc(settingsRef, newSettings, { merge: true });
      showToast('Configuración guardada correctamente');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar configuración', 'error');
    }
  };

  const navItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'booking', label: 'Agendar', icon: CalendarPlus },
    { id: 'vehicle', label: 'Mi Vehículo', icon: Car },
    { id: 'admin', label: 'Taller', icon: Lock, badge: pendingAppointmentsCount },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30">
      {/* BARRA SUPERIOR (Desktop + Branding Móvil) */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={() => {
              setActiveTab('home');
              setSelectedClientPlate(null);
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wide uppercase text-white leading-tight">
                {settings.workshopName}
              </h1>
              <p className="text-[11px] text-cyan-400 font-medium leading-tight flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {settings.location}
              </p>
            </div>
          </button>

          {/* Navegación Escritorio */}
          <nav className="hidden md:flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Botón rápido WhatsApp en header móvil */}
          <a
            href={`https://wa.me/${(settings.whatsappNumber || '').replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="md:hidden px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-semibold flex items-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-5xl mx-auto px-4 pt-5 pb-28 md:pb-12">
        {loadingData ? (
          <div className="flex flex-col items-center justify-center py-28 text-slate-400">
            <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium">Conectando con {settings.workshopName}...</p>
          </div>
        ) : (
          <>
            {/* ==============================================================
                PESTAÑA 1: INICIO (PORTADA COMERCIAL)
               ============================================================== */}
            {activeTab === 'home' && (
              <HomeView
                settings={settings}
                onGoBooking={() => setActiveTab('booking')}
                onGoVehicle={() => setActiveTab('vehicle')}
              />
            )}

            {/* ==============================================================
                PESTAÑA 2: AGENDAR CITA (TALLER FIJO O UNIDAD MÓVIL)
               ============================================================== */}
            {activeTab === 'booking' && (
              <BookingView
                user={user}
                settings={settings}
                onBooked={() => showToast('¡Solicitud de cita registrada con éxito!')}
              />
            )}

            {/* ==============================================================
                PESTAÑA 3: MI VEHÍCULO (EXPEDIENTE DIGITAL)
               ============================================================== */}
            {activeTab === 'vehicle' && (
              <div className="max-w-xl mx-auto">
                {currentClientVehicle ? (
                  <ClientVehicleCard
                    vehicle={currentClientVehicle}
                    settings={settings}
                    onBack={() => {
                      setSelectedClientPlate(null);
                      setPlateSearch('');
                    }}
                    onOpenPhoto={(url) => setLightboxImage(url)}
                  />
                ) : (
                  <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center shadow-xl">
                      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                        <Car className="w-7 h-7 text-cyan-400" />
                      </div>
                      <h2 className="text-xl font-bold text-white mb-1.5">
                        Expediente Digital de tu Vehículo
                      </h2>
                      <p className="text-sm text-slate-400 mb-6">
                        Ingresa tu número de placa para consultar tu último cambio de aceite,
                        hallazgos técnicos y próximo servicio.
                      </p>

                      <form onSubmit={handleClientSearchSubmit} className="space-y-3">
                        <div className="relative">
                          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={plateSearch}
                            onChange={(e) => {
                              setPlateSearch(e.target.value.toUpperCase());
                              setClientNotFound(false);
                            }}
                            placeholder="Ej: ABC-123"
                            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder-slate-500 text-base font-bold tracking-wider uppercase outline-none transition-all"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-cyan-500/20 transition-all"
                        >
                          Consultar Mi Vehículo
                        </button>
                      </form>

                      {clientNotFound && (
                        <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 text-left">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            No encontramos la placa <strong>{plateSearch}</strong>. Verifica el
                            número o escríbenos por WhatsApp para ayudarte.
                          </span>
                        </div>
                      )}
                    </div>

                    {vehicles.length === 0 ? (
                      <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-2xl p-6 text-center">
                        <Sparkles className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                        <h3 className="text-sm font-semibold text-white mb-1">
                          Aún no hay vehículos cargados
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                          Puedes cargar vehículos y citas de ejemplo para probar la plataforma al
                          instante.
                        </p>
                        <button
                          onClick={handleSeedDemoData}
                          className="px-4 py-2.5 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-semibold"
                        >
                          Cargar Datos de Ejemplo
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
                          Vehículos recientes en {settings.workshopName}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {vehicles.slice(0, 4).map((v) => {
                            const lastSrv = v.services?.[0];
                            const status = getServiceStatus(lastSrv?.nextServiceDate);
                            return (
                              <button
                                key={v.id}
                                onClick={() => setSelectedClientPlate(v.plate)}
                                className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3 text-left transition-all group"
                              >
                                <img
                                  src={v.photoUrl || CAR_PLACEHOLDER_VW}
                                  alt={v.brandModel}
                                  className="w-14 h-14 rounded-xl object-cover bg-slate-950 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <span className="inline-block text-[11px] font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-cyan-400 mb-1">
                                    {v.plate}
                                  </span>
                                  <p className="text-sm font-bold text-white truncate">
                                    {v.brandModel} {v.year}
                                  </p>
                                  <p className={`text-[11px] font-medium ${status.colorClass}`}>
                                    {status.label}
                                  </p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ==============================================================
                PESTAÑA 4: PANEL TALLER (PROTEGIDO CON PIN)
               ============================================================== */}
            {activeTab === 'admin' && (
              <div className="max-w-3xl mx-auto">
                {!isAdminUnlocked ? (
                  <div className="max-w-sm mx-auto mt-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center shadow-xl">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                      <ShieldCheck className="w-7 h-7 text-cyan-400" />
                    </div>
                    <h2 className="text-lg font-bold text-white mb-1">Panel {settings.workshopName}</h2>
                    <p className="text-xs text-slate-400 mb-5">
                      Acceso exclusivo para gestión de citas, ruta móvil y expedientes.
                    </p>
                    <form onSubmit={handlePinSubmit} className="space-y-3">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={8}
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          setPinError('');
                        }}
                        placeholder="••••"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-2xl py-3.5 text-center text-2xl tracking-[0.5em] text-white outline-none"
                      />
                      {pinError && <p className="text-xs text-rose-400">{pinError}</p>}
                      <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-cyan-500/20"
                      >
                        Desbloquear Panel
                      </button>
                    </form>
                    <p className="mt-4 text-[11px] text-slate-500">
                      PIN inicial: <span className="text-slate-300 font-mono">1234</span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Sub-navegación del Panel */}
                    <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
                      <div className="flex items-center gap-1.5">
                        {[
                          {
                            id: 'agenda',
                            label: 'Agenda / Ruta',
                            icon: ClipboardList,
                            badge: pendingAppointmentsCount,
                          },
                          {
                            id: 'vehicles',
                            label: `Vehículos (${vehicles.length})`,
                            icon: Car,
                          },
                          { id: 'reminders', label: 'Recordatorios', icon: Bell },
                          { id: 'settings', label: 'Config', icon: Settings },
                        ].map((tab) => {
                          const Icon = tab.icon;
                          const active = adminSubTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => {
                                setAdminSubTab(tab.id);
                                setSelectedAdminVehicleId(null);
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap border transition-all ${
                                active
                                  ? 'bg-slate-800 border-cyan-500/60 text-white'
                                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 text-cyan-400" />
                              {tab.label}
                              {tab.badge > 0 && (
                                <span className="px-1.5 rounded-full text-[10px] bg-rose-500 text-white">
                                  {tab.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => setIsAdminUnlocked(false)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 shrink-0"
                        title="Cerrar sesión"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>

                    {/* SUB-PESTAÑA: AGENDA / RUTA */}
                    {adminSubTab === 'agenda' && (
                      <AdminAgendaTab
                        appointments={appointments}
                        settings={settings}
                        onUpdateStatus={handleUpdateAppointmentStatus}
                        onRequestDelete={(item) =>
                          setConfirmDeleteItem({ type: 'appointment', item })
                        }
                      />
                    )}

                    {/* SUB-PESTAÑA: VEHÍCULOS */}
                    {adminSubTab === 'vehicles' &&
                      (currentAdminVehicle ? (
                        <AdminVehicleDetail
                          vehicle={currentAdminVehicle}
                          settings={settings}
                          onBack={() => setSelectedAdminVehicleId(null)}
                          onAddService={() => setShowNewServiceModal(true)}
                          onShowQr={() => setQrVehicle(currentAdminVehicle)}
                          onPreviewClient={() => {
                            setSelectedClientPlate(currentAdminVehicle.plate);
                            setActiveTab('vehicle');
                          }}
                          onRequestDelete={() =>
                            setConfirmDeleteItem({
                              type: 'vehicle',
                              item: currentAdminVehicle,
                            })
                          }
                          onOpenPhoto={(url) => setLightboxImage(url)}
                        />
                      ) : (
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={adminSearch}
                                onChange={(e) => setAdminSearch(e.target.value)}
                                placeholder="Buscar por placa, cliente o modelo..."
                                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none"
                              />
                            </div>
                            <button
                              onClick={() => setShowNewVehicleModal(true)}
                              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20 shrink-0"
                            >
                              <Plus className="w-4 h-4" />
                              Nuevo Vehículo
                            </button>
                          </div>

                          {vehicles.length === 0 ? (
                            <div className="bg-slate-900 border border-dashed border-slate-800 rounded-2xl p-8 text-center">
                              <Car className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                              <p className="text-sm text-slate-300 font-medium mb-3">
                                No hay vehículos registrados todavía
                              </p>
                              <button
                                onClick={handleSeedDemoData}
                                className="px-4 py-2 bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-semibold"
                              >
                                Cargar Datos de Ejemplo
                              </button>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {vehicles
                                .filter((v) => {
                                  const q = adminSearch.toLowerCase();
                                  return (
                                    !q ||
                                    (v.plate || '').toLowerCase().includes(q) ||
                                    (v.brandModel || '').toLowerCase().includes(q) ||
                                    (v.clientName || '').toLowerCase().includes(q)
                                  );
                                })
                                .map((v) => {
                                  const lastSrv = v.services?.[0];
                                  const status = getServiceStatus(lastSrv?.nextServiceDate);
                                  return (
                                    <div
                                      key={v.id}
                                      onClick={() => setSelectedAdminVehicleId(v.id)}
                                      className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer transition-all"
                                    >
                                      <img
                                        src={v.photoUrl || CAR_PLACEHOLDER_VW}
                                        alt={v.brandModel}
                                        className="w-16 h-16 rounded-xl object-cover bg-slate-950 shrink-0"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="text-xs font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-cyan-400">
                                            {v.plate}
                                          </span>
                                          <span
                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${status.bgClass} ${status.colorClass} ${status.borderClass}`}
                                          >
                                            {status.label}
                                          </span>
                                        </div>
                                        <h3 className="text-sm font-bold text-white truncate">
                                          {v.brandModel} {v.year}
                                        </h3>
                                        <p className="text-xs text-slate-400 truncate mt-0.5">
                                          {v.clientName || 'Sin cliente'} •{' '}
                                          {lastSrv
                                            ? `${formatNumber(lastSrv.mileage)} km`
                                            : 'Sin servicios'}
                                        </p>
                                      </div>
                                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      ))}

                    {/* SUB-PESTAÑA: RECORDATORIOS */}
                    {adminSubTab === 'reminders' && (
                      <AdminRemindersTab vehicles={vehicles} settings={settings} />
                    )}

                    {/* SUB-PESTAÑA: CONFIGURACIÓN */}
                    {adminSubTab === 'settings' && (
                      <SettingsPanel
                        settings={settings}
                        onSave={handleSaveSettings}
                        onSeedDemo={handleSeedDemoData}
                      />
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* BARRA DE NAVEGACIÓN INFERIOR FIJA (Móvil) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/90 px-2 py-1.5">
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  active ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-1 right-4 w-4 h-4 rounded-full text-[9px] font-bold bg-rose-500 text-white flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ====================================================================
          MODALES
         ==================================================================== */}
      {showNewVehicleModal && (
        <NewVehicleModal
          existingPlates={vehicles.map((v) => normalizePlateKey(v.plate))}
          onClose={() => setShowNewVehicleModal(false)}
          onCreated={(newId) => {
            setShowNewVehicleModal(false);
            setSelectedAdminVehicleId(newId);
            showToast('Vehículo registrado exitosamente');
          }}
        />
      )}

      {showNewServiceModal && currentAdminVehicle && (
        <NewServiceModal
          vehicle={currentAdminVehicle}
          onClose={() => setShowNewServiceModal(false)}
          onSaved={() => {
            setShowNewServiceModal(false);
            showToast('Servicio guardado en el expediente');
          }}
        />
      )}

      {qrVehicle && (
        <QrStickerModal
          vehicle={qrVehicle}
          settings={settings}
          onClose={() => setQrVehicle(null)}
        />
      )}

      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-white">
              {confirmDeleteItem.type === 'vehicle'
                ? '¿Eliminar vehículo?'
                : '¿Eliminar cita?'}
            </h3>
            <p className="text-xs text-slate-400">
              Esta acción no se puede deshacer. Se borrará el registro permanentemente.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Evidencia técnica"
            className="max-w-full max-h-[85vh] rounded-2xl border border-slate-700 object-contain"
          />
        </div>
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-2xl border flex items-center gap-2 text-xs font-semibold bg-slate-900 border-cyan-500/50 text-white">
          <CheckCircle2
            className={`w-4 h-4 ${
              toast.type === 'error' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          />
          {toast.message}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VISTA 1: INICIO (PORTADA COMERCIAL TALLER 3L)
// ============================================================================
function HomeView({ settings, onGoBooking, onGoVehicle }) {
  return (
    <div className="space-y-6">
      {/* Hero Principal */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/60 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            {settings.location} • Taller Fijo & Unidad Móvil
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Mantenimiento profesional y diagnóstico avanzado para tu vehículo
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            En <strong>{settings.workshopName}</strong> cuidamos tu carro en nuestro taller
            especializado o vamos directo hasta tu casa u oficina con nuestra Unidad Móvil
            Exprés. Cada servicio queda respaldado en tu expediente digital.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={onGoBooking}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
            >
              <CalendarPlus className="w-5 h-5" />
              Agendar Cita Ahora
            </button>
            <button
              onClick={onGoVehicle}
              className="px-6 py-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <Car className="w-5 h-5 text-cyan-400" />
              Consultar mi Vehículo
            </button>
          </div>
        </div>
      </section>

      {/* Dos Tarjetas Destacadas: Taller Fijo vs Unidad Móvil */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Taller Fijo */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-blue-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">Taller Fijo Especializado</h3>
            <p className="text-xs text-slate-400 mt-1">
              Equipamiento profesional en Puriscal para diagnósticos complejos y reparaciones
              mayores.
            </p>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {[
              'Diagnóstico electrónico avanzado y osciloscopio',
              'Especialistas en vehículos Diésel e Híbridos',
              'Mecánica general, suspensión, dirección y frenos',
              'Mantenimiento preventivo y aire acondicionado',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Unidad Móvil */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-cyan-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
            <Truck className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">Unidad Móvil Exprés</h3>
            <p className="text-xs text-slate-400 mt-1">
              Llevamos el taller hasta tu casa o trabajo sin que pierdas tiempo en presas.
            </p>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {[
              'Cambio de aceite y filtros a domicilio',
              'Cambio de pastillas y líquido de frenos',
              'Escaneo automotriz y cambio de refrigerante',
              'Revisión y servicio de Aire Acondicionado (A/C)',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Franja de Marcas de Respaldo */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Award className="w-4 h-4 text-cyan-400" />
            Trabajamos con respaldo de calidad
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {['PETRO-CANADA', 'GRC', 'WÜRTH'].map((brand) => (
              <span
                key={brand}
                className="px-4 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-black tracking-widest text-slate-200"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// VISTA 2: AGENDAR CITA (CON MODALIDAD Y GPS)
// ============================================================================
function BookingView({ user, settings, onBooked }) {
  const [modality, setModality] = useState('Unidad Móvil');
  const [selectedServices, setSelectedServices] = useState(['Cambio de Aceite']);
  const [plate, setPlate] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gps, setGps] = useState({ lat: null, lng: null });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('Mañana');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const toggleService = (srv) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Tu navegador no soporta geolocalización. Escribe tu dirección arriba.');
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setGpsLoading(false);
      },
      () => {
        setGpsError(
          'No pudimos acceder a tu ubicación (permiso denegado o GPS apagado). Puedes escribir la dirección manualmente.'
        );
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || selectedServices.length === 0) return;
    setSubmitting(true);
    try {
      const payload = {
        modality,
        services: selectedServices,
        plate: normalizePlateDisplay(plate),
        brandModel: brandModel.trim(),
        year: year.trim(),
        mileage: mileage.trim(),
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        address: modality === 'Unidad Móvil' ? address.trim() : settings.location,
        lat: modality === 'Unidad Móvil' ? gps.lat : null,
        lng: modality === 'Unidad Móvil' ? gps.lng : null,
        date,
        timeSlot,
        status: 'Pendiente',
        createdAt: new Date().toISOString(),
      };
      const ref = collection(db, 'artifacts', appId, 'public', 'data', 'appointments');
      await addDoc(ref, payload);
      setConfirmedBooking(payload);
      onBooked();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const mapsLink =
      confirmedBooking.lat && confirmedBooking.lng
        ? `https://www.google.com/maps?q=${confirmedBooking.lat},${confirmedBooking.lng}`
        : '';
    const waText = encodeURIComponent(
      `¡Hola ${settings.workshopName}! Acabo de agendar una cita:\n\n` +
        `• Modalidad: ${confirmedBooking.modality}\n` +
        `• Servicios: ${confirmedBooking.services.join(', ')}\n` +
        `• Vehículo: ${confirmedBooking.brandModel} ${confirmedBooking.year} (Placa: ${confirmedBooking.plate})\n` +
        `• Fecha: ${formatDateES(confirmedBooking.date)} (${confirmedBooking.timeSlot})\n` +
        `• Cliente: ${confirmedBooking.clientName} (${confirmedBooking.clientPhone})` +
        (confirmedBooking.modality === 'Unidad Móvil'
          ? `\n• Dirección: ${confirmedBooking.address || 'Ubicación GPS'}${
              mapsLink ? `\n• Mapa: ${mapsLink}` : ''
            }`
          : '')
    );
    const waUrl = `https://wa.me/${(settings.whatsappNumber || '').replace(
      /\D/g,
      ''
    )}?text=${waText}`;

    return (
      <div className="max-w-lg mx-auto bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-white">¡Cita Registrada!</h2>
          <p className="text-sm text-slate-400 mt-1">
            Hemos recibido tu solicitud en estado <strong>Pendiente</strong>. Envíanos el
            resumen por WhatsApp para confirmarte de inmediato.
          </p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left text-xs space-y-1.5 text-slate-300">
          <p>
            <strong>Modalidad:</strong> {confirmedBooking.modality}
          </p>
          <p>
            <strong>Vehículo:</strong> {confirmedBooking.brandModel} {confirmedBooking.year} (
            {confirmedBooking.plate})
          </p>
          <p>
            <strong>Fecha:</strong> {formatDateES(confirmedBooking.date)} •{' '}
            {confirmedBooking.timeSlot}
          </p>
          <p>
            <strong>Servicios:</strong> {confirmedBooking.services.join(', ')}
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25"
        >
          <MessageCircle className="w-5 h-5" />
          Enviar Resumen por WhatsApp
        </a>
        <button
          onClick={() => setConfirmedBooking(null)}
          className="text-xs font-semibold text-slate-400 hover:text-white"
        >
          Agendar otra cita
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl"
      >
        <div>
          <h2 className="text-xl font-extrabold text-white">Agendar Cita</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Elige si prefieres visitarnos en Puriscal o que nuestra Unidad Móvil llegue a tu
            ubicación.
          </p>
        </div>

        {/* Selector de Modalidad */}
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              id: 'Unidad Móvil',
              title: 'Unidad Móvil',
              sub: 'A Domicilio',
              icon: Truck,
            },
            {
              id: 'Taller Fijo',
              title: 'Taller Fijo',
              sub: 'Puriscal',
              icon: Building2,
            },
          ].map((m) => {
            const Icon = m.icon;
            const active = modality === m.id;
            return (
              <button
                type="button"
                key={m.id}
                onClick={() => setModality(m.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                  active
                    ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-md shadow-cyan-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Icon className={`w-6 h-6 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div>
                  <p className="text-sm font-bold leading-tight">{m.title}</p>
                  <p className="text-[11px] opacity-80">{m.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Chips de Servicios */}
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-2">
            ¿Qué servicio necesitas? *
          </label>
          <div className="flex flex-wrap gap-2">
            {BOOKING_SERVICES.map((srv) => {
              const active = selectedServices.includes(srv);
              return (
                <button
                  type="button"
                  key={srv}
                  onClick={() => toggleService(srv)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {srv}
                </button>
              );
            })}
          </div>
        </div>

        {/* Datos del Vehículo */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Placa *</label>
            <input
              type="text"
              required
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="ABC-123"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white uppercase outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Año *</label>
            <input
              type="number"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2019"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Marca y Modelo *</label>
            <input
              type="text"
              required
              value={brandModel}
              onChange={(e) => setBrandModel(e.target.value)}
              placeholder="Toyota Hilux"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Kilometraje aprox.</label>
            <input
              type="number"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              placeholder="75000"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>

        {/* Datos de Contacto */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Tu Nombre *</label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Luis Loría"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">WhatsApp / Teléfono *</label>
            <input
              type="tel"
              required
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="8888-7777"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>

        {/* Dirección y GPS solo si es Unidad Móvil */}
        {modality === 'Unidad Móvil' && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">
                Dirección / Zona (Unidad Móvil) *
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: Santiago de Puriscal, 150m sur del parque..."
                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleCaptureGps}
              disabled={gpsLoading}
              className="w-full py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              {gpsLoading
                ? 'Obteniendo ubicación GPS...'
                : gps.lat
                ? `Ubicación capturada (${gps.lat}, ${gps.lng})`
                : 'Capturar mi ubicación GPS'}
            </button>
            {gpsError && <p className="text-[11px] text-amber-400">{gpsError}</p>}
          </div>
        )}

        {/* Fecha y Franja Horaria */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Fecha Preferida *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Franja Horaria</label>
            <div className="grid grid-cols-2 gap-2">
              {['Mañana', 'Tarde'].map((slot) => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => setTimeSlot(slot)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    timeSlot === slot
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || selectedServices.length === 0}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-cyan-500/25"
        >
          {submitting ? 'Enviando solicitud...' : 'Confirmar Solicitud de Cita'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// VISTA 3: EXPEDIENTE DIGITAL DEL VEHÍCULO (CLIENTE)
// ============================================================================
function ClientVehicleCard({ vehicle, settings, onBack, onOpenPhoto }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const services = vehicle.services || [];
  const latest = services[0];
  const status = getServiceStatus(latest?.nextServiceDate);

  const whatsappMessage = encodeURIComponent(
    `Hola ${settings.workshopName}, revisé el expediente digital de mi ${vehicle.brandModel} ${vehicle.year} (Placa: ${vehicle.plate}) y quiero coordinar mi próximo mantenimiento.`
  );
  const whatsappUrl = `https://wa.me/${(settings.whatsappNumber || '').replace(
    /\D/g,
    ''
  )}?text=${whatsappMessage}`;

  return (
    <div className="space-y-4 pb-16">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Buscar otra placa
      </button>

      {/* Tarjeta Hero del Vehículo */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="relative h-56 sm:h-64 bg-slate-950">
          <img
            src={vehicle.photoUrl || CAR_PLACEHOLDER_VW}
            alt={vehicle.brandModel}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

          <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/10 text-[11px] font-bold uppercase text-white flex items-center gap-1.5">
            <Wrench className="w-3 h-3 text-cyan-400" />
            {settings.workshopName}
          </div>

          <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-lg bg-slate-950/85 backdrop-blur-md border border-cyan-500/40 text-xs font-extrabold tracking-widest text-cyan-300">
            {vehicle.plate}
          </div>
        </div>

        <div className="px-5 pt-3 pb-6 text-center -mt-6 relative z-10">
          <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight">
            {vehicle.brandModel} {vehicle.year}
          </h2>
          {latest && (
            <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-sm font-bold text-white">
                <Gauge className="w-4 h-4 text-cyan-400" />
                {formatNumber(latest.mileage)} KM
              </span>
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${status.bgClass} ${status.colorClass} ${status.borderClass}`}
              >
                {status.label}
              </span>
            </div>
          )}
        </div>
      </div>

      {latest && (
        <div className="space-y-3">
          {/* Cambio de Aceite */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                Cambio de Aceite Realizado:
              </p>
              <p className="text-xl font-bold text-white">{latest.oilChanged ? 'Sí' : 'No'}</p>
              {latest.oilChanged && latest.oilDetail && (
                <p className="text-xs text-emerald-400 font-medium">{latest.oilDetail}</p>
              )}
            </div>
            <CheckCircle2
              className={`w-7 h-7 ${
                latest.oilChanged ? 'text-emerald-400' : 'text-slate-600'
              }`}
            />
          </div>

          {/* Filtros Desplegable */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="w-full bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-2xl p-4 text-left transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-0.5">
                  <Filter className="w-3.5 h-3.5 text-cyan-400" />
                  Filtros:
                </p>
                <p className="text-base font-bold text-white">
                  {latest.filters?.length
                    ? `${latest.filters
                        .map((f) => f.replace('Filtro de ', ''))
                        .join(', ')} Cambiados`
                    : 'Sin cambios de filtros'}
                </p>
              </div>
              {filtersOpen ? (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronRight className="w-5 h-5 text-slate-400" />
              )}
            </div>
            {filtersOpen && (
              <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
                {FILTER_OPTIONS.map((opt) => {
                  const done = latest.filters?.includes(opt);
                  return (
                    <div
                      key={opt}
                      className={`text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 ${
                        done
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-950 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                      {opt.replace('Filtro de ', '')}
                    </div>
                  );
                })}
              </div>
            )}
          </button>

          {/* Fecha Último Servicio y Próximo Servicio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                Fecha Último Servicio:
              </p>
              <p className="text-lg font-extrabold text-white">{formatDateES(latest.date)}</p>
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-cyan-300">
                {latest.modality || 'Taller Fijo'}
              </span>
            </div>

            <div className={`rounded-2xl p-4 border ${status.bgClass} ${status.borderClass}`}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Próximo Servicio
              </p>
              <p className="text-lg font-extrabold text-white">
                {formatDateES(latest.nextServiceDate)}
              </p>
              {latest.nextServiceMileage > 0 && (
                <p className="text-xs text-slate-300 font-semibold mt-0.5">
                  o a los {formatNumber(latest.nextServiceMileage)} km
                </p>
              )}
            </div>
          </div>

          {/* Hallazgos y Recomendaciones Técnicas */}
          {latest.findings && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
              <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-1.5 uppercase tracking-wide">
                <AlertTriangle className="w-4 h-4" />
                Hallazgos y Recomendaciones Técnicas
              </p>
              <p className="text-sm text-amber-100 leading-relaxed">{latest.findings}</p>
            </div>
          )}

          {/* Historial Cronológico */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <button
              onClick={() => setHistoryOpen(!historyOpen)}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/60"
            >
              <span className="text-sm font-bold text-white">
                Historial Completo de Visitas ({services.length})
              </span>
              {historyOpen ? (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronRight className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {historyOpen && (
              <div className="px-4 pb-4 space-y-3 border-t border-slate-800 pt-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          {formatDateES(srv.date)}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            srv.modality === 'Unidad Móvil'
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-blue-500/15 text-blue-300'
                          }`}
                        >
                          {srv.modality || 'Taller Fijo'}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        {formatNumber(srv.mileage)} km
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">
                      <strong>Aceite:</strong> {srv.oilChanged ? srv.oilDetail || 'Sí' : 'No'}
                    </p>
                    {srv.otherServices?.length > 0 && (
                      <p className="text-xs text-slate-400">
                        <strong>Servicios:</strong> {srv.otherServices.join(', ')}
                      </p>
                    )}
                    {srv.notes && <p className="text-xs text-slate-400 italic">{srv.notes}</p>}

                    {srv.evidencePhotos?.length > 0 && (
                      <div className="flex gap-2 pt-1">
                        {srv.evidencePhotos.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => onOpenPhoto(img)}
                            className="w-16 h-16 rounded-lg overflow-hidden border border-slate-700 hover:border-cyan-400"
                          >
                            <img
                              src={img}
                              alt="Evidencia"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Botón Fijo WhatsApp */}
      <div className="fixed bottom-16 md:bottom-4 left-0 right-0 z-30 px-4 pointer-events-none">
        <div className="max-w-xl mx-auto pointer-events-auto">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2.5 text-sm transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            Contactar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PANEL TALLER - SUB-PESTAÑA: AGENDA / RUTA
// ============================================================================
function AdminAgendaTab({ appointments, settings, onUpdateStatus, onRequestDelete }) {
  const [filter, setFilter] = useState('Pendiente');

  const filtered = appointments.filter((a) => filter === 'Todas' || a.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['Pendiente', 'Confirmada', 'Completada', 'Todas'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              filter === st
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No hay citas en estado <strong>{filter}</strong>.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const hasGps = a.lat && a.lng;
            const wazeUrl = hasGps
              ? `https://waze.com/ul?ll=${a.lat},${a.lng}&navigate=yes`
              : `https://waze.com/ul?q=${encodeURIComponent(a.address || 'Puriscal')}`;
            const mapsUrl = hasGps
              ? `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  a.address || 'Puriscal'
                )}`;

            const phoneClean = (a.clientPhone || '').replace(/\D/g, '');
            const waConfirmUrl = `https://wa.me/${
              phoneClean.startsWith('506') ? phoneClean : `506${phoneClean}`
            }?text=${encodeURIComponent(
              `¡Hola ${a.clientName}! Te confirmamos tu cita en ${settings.workshopName} (${
                a.modality
              }) para tu ${a.brandModel} (${a.plate}) el día ${formatDateES(a.date)} en la ${
                a.timeSlot
              }. ¡Gracias por preferirnos!`
            )}`;

            return (
              <div
                key={a.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          a.modality === 'Unidad Móvil'
                            ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                            : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {a.modality}
                      </span>
                      <span className="text-xs font-bold text-white">
                        {formatDateES(a.date)} • {a.timeSlot}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white">
                      {a.brandModel} {a.year} ({a.plate})
                    </h4>
                    <p className="text-xs text-slate-400">
                      {a.clientName} • {a.clientPhone}
                    </p>
                  </div>
                  <button
                    onClick={() => onRequestDelete(a)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(a.services || []).map((s) => (
                    <span
                      key={s}
                      className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                {a.modality === 'Unidad Móvil' && (a.address || hasGps) && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                    {a.address && <p className="text-xs text-slate-300">{a.address}</p>}
                    <div className="flex gap-2">
                      <a
                        href={wazeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold text-center"
                      >
                        Abrir en Waze
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold text-center"
                      >
                        Google Maps
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {a.status === 'Pendiente' && (
                    <button
                      onClick={() => onUpdateStatus(a.id, 'Confirmada')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                    >
                      Confirmar
                    </button>
                  )}
                  {a.status !== 'Completada' && (
                    <button
                      onClick={() => onUpdateStatus(a.id, 'Completada')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Completar
                    </button>
                  )}
                  <a
                    href={waConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Confirmar por WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PANEL TALLER - SUB-PESTAÑA: RECORDATORIOS
// ============================================================================
function AdminRemindersTab({ vehicles, settings }) {
  const reminderList = useMemo(() => {
    return vehicles
      .map((v) => {
        const latest = v.services?.[0];
        const status = getServiceStatus(latest?.nextServiceDate);
        const hasFindings = Boolean(latest?.findings && latest.findings.trim().length > 0);
        const needsReminder =
          status.statusKey === 'overdue' || status.statusKey === 'soon' || hasFindings;
        return { vehicle: v, latest, status, hasFindings, needsReminder };
      })
      .filter((item) => item.needsReminder);
  }, [vehicles]);

  if (reminderList.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
        Todos tus vehículos están al día y sin hallazgos pendientes.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reminderList.map(({ vehicle, latest, status, hasFindings }) => {
        const phoneClean = (vehicle.clientPhone || '').replace(/\D/g, '');
        const msg = encodeURIComponent(
          `¡Hola ${vehicle.clientName || ''}! Te saludamos de ${settings.workshopName}. ` +
            `Te recordamos que tu ${vehicle.brandModel} (${vehicle.plate}) ` +
            (status.statusKey === 'overdue'
              ? `tiene su mantenimiento vencido (${formatDateES(latest?.nextServiceDate)}). `
              : status.statusKey === 'soon'
              ? `está próximo a su mantenimiento (${formatDateES(latest?.nextServiceDate)}). `
              : '') +
            (hasFindings ? `Además, dejamos anotada esta recomendación técnica: "${latest.findings}". ` : '') +
            `¿Te agendamos en Taller Fijo o con nuestra Unidad Móvil?`
        );
        const waUrl = `https://wa.me/${
          phoneClean.startsWith('506') ? phoneClean : `506${phoneClean}`
        }?text=${msg}`;

        return (
          <div
            key={vehicle.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">
                  {vehicle.brandModel} {vehicle.year} ({vehicle.plate})
                </h4>
                <p className="text-xs text-slate-400">
                  {vehicle.clientName || 'Sin nombre'} • {vehicle.clientPhone || 'Sin teléfono'}
                </p>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${status.bgClass} ${status.colorClass} ${status.borderClass}`}
              >
                {status.label}
              </span>
            </div>

            {hasFindings && (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5">
                <strong>Hallazgo:</strong> {latest.findings}
              </p>
            )}

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar Recordatorio por WhatsApp
            </a>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================================
// PANEL TALLER - DETALLE DE VEHÍCULO
// ============================================================================
function AdminVehicleDetail({
  vehicle,
  settings,
  onBack,
  onAddService,
  onShowQr,
  onPreviewClient,
  onRequestDelete,
  onOpenPhoto,
}) {
  const latest = vehicle.services?.[0];
  const shareUrl = buildVehicleShareUrl(vehicle.plate);
  const phoneClean = (vehicle.clientPhone || '').replace(/\D/g, '');
  const summaryText = encodeURIComponent(
    `¡Hola ${vehicle.clientName || ''}! Tu ${vehicle.brandModel} ${vehicle.year} (${
      vehicle.plate
    }) ya tiene actualizado su expediente digital en ${settings.workshopName}.\n\n` +
      `Consúltalo aquí:\n${shareUrl}`
  );
  const sendWhatsappUrl = `https://wa.me/${
    phoneClean.startsWith('506') ? phoneClean : `506${phoneClean}`
  }?text=${summaryText}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a vehículos
        </button>
        <button
          onClick={onRequestDelete}
          className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Eliminar
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
        <img
          src={vehicle.photoUrl || CAR_PLACEHOLDER_VW}
          alt={vehicle.brandModel}
          className="w-20 h-20 rounded-xl object-cover bg-slate-950 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-cyan-400">
            {vehicle.plate}
          </span>
          <h3 className="text-base font-bold text-white mt-1 truncate">
            {vehicle.brandModel} {vehicle.year}
          </h3>
          <p className="text-xs text-slate-400">{vehicle.clientName || 'Sin cliente'}</p>
          {vehicle.clientPhone && (
            <p className="text-xs text-slate-500">{vehicle.clientPhone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onAddService}
          className="col-span-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-5 h-5" />
          Registrar Nuevo Servicio
        </button>
        <button
          onClick={onShowQr}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white text-xs font-semibold py-3 px-3 rounded-xl flex items-center justify-center gap-2"
        >
          <QrCode className="w-4 h-4 text-cyan-400" />
          Sticker QR
        </button>
        <a
          href={sendWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold py-3 px-3 rounded-xl flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Enviar Ficha WhatsApp
        </a>
        <button
          onClick={onPreviewClient}
          className="col-span-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold py-2.5 px-3 rounded-xl"
        >
          Ver Expediente como Cliente
        </button>
      </div>

      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Historial de Servicios ({vehicle.services?.length || 0})
        </h4>
        {!vehicle.services?.length ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
            Sin servicios registrados todavía.
          </div>
        ) : (
          vehicle.services.map((srv) => (
            <div
              key={srv.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{formatDateES(srv.date)}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300">
                    {srv.modality || 'Taller Fijo'}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  {formatNumber(srv.mileage)} km
                </span>
              </div>
              <p className="text-xs text-slate-300">
                <strong>Aceite:</strong> {srv.oilChanged ? srv.oilDetail || 'Sí' : 'No'}
              </p>
              {srv.findings && (
                <p className="text-xs text-amber-300">
                  <strong>Hallazgos:</strong> {srv.findings}
                </p>
              )}
              {srv.evidencePhotos?.length > 0 && (
                <div className="flex gap-2 pt-1">
                  {srv.evidencePhotos.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => onOpenPhoto(img)}
                      className="w-14 h-14 rounded-lg overflow-hidden border border-slate-700"
                    >
                      <img src={img} alt="Evidencia" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: NUEVO VEHÍCULO
// ============================================================================
function NewVehicleModal({ existingPlates, onClose, onCreated }) {
  const [plate, setPlate] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [year, setYear] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      setPhotoUrl(base64);
    } catch {
      setError('No se pudo procesar la imagen.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const displayPlate = normalizePlateDisplay(plate);
    const key = normalizePlateKey(plate);
    if (!key || !brandModel.trim()) {
      setError('Placa y marca/modelo son obligatorios.');
      return;
    }
    if (existingPlates.includes(key)) {
      setError(`Ya existe un vehículo con la placa ${displayPlate}.`);
      return;
    }
    setSaving(true);
    try {
      const ref = collection(db, 'artifacts', appId, 'public', 'data', 'vehicles');
      const docRef = await addDoc(ref, {
        plate: displayPlate,
        brandModel: brandModel.trim().toUpperCase(),
        year: year.trim(),
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        photoUrl: photoUrl.trim() || CAR_PLACEHOLDER_VW,
        createdAt: new Date().toISOString(),
        services: [],
      });
      onCreated(docRef.id);
    } catch (err) {
      console.error(err);
      setError('Error al guardar el vehículo.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Nuevo Vehículo</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Placa *</label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="ABC-123"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white uppercase outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Año</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2020"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Marca y Modelo *</label>
            <input
              type="text"
              required
              value={brandModel}
              onChange={(e) => setBrandModel(e.target.value)}
              placeholder="Ej: Toyota Hilux"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Cliente</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nombre"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">WhatsApp</label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="50688887777"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Foto del Vehículo</label>
            <label className="w-full bg-slate-950 hover:bg-slate-800 border border-dashed border-slate-700 rounded-xl py-2.5 px-3 text-xs text-slate-300 flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4 text-cyan-400" />
              Tomar o subir foto
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {photoUrl && (
              <img
                src={photoUrl}
                alt="Vista previa"
                className="mt-2 w-full h-32 object-cover rounded-xl border border-slate-800"
              />
            )}
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 rounded-xl"
          >
            {saving ? 'Guardando...' : 'Guardar Vehículo'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: REGISTRAR SERVICIO (CON MODALIDAD, HALLAZGOS Y FOTOS DE EVIDENCIA)
// ============================================================================
function NewServiceModal({ vehicle, onClose, onSaved }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
  const defaultNextDate = sixMonthsLater.toISOString().split('T')[0];
  const lastMileage = vehicle.services?.[0]?.mileage || '';

  const [modality, setModality] = useState('Taller Fijo');
  const [date, setDate] = useState(todayStr);
  const [mileage, setMileage] = useState(lastMileage ? String(lastMileage) : '');
  const [nextServiceDate, setNextServiceDate] = useState(defaultNextDate);
  const [nextServiceMileage, setNextServiceMileage] = useState(
    lastMileage ? String(Number(lastMileage) + 10000) : ''
  );
  const [oilChanged, setOilChanged] = useState(true);
  const [oilDetail, setOilDetail] = useState('Petro-Canada 5W-30 Sintético');
  const [filters, setFilters] = useState(['Filtro de Aceite']);
  const [otherServices, setOtherServices] = useState([]);
  const [findings, setFindings] = useState('');
  const [notes, setNotes] = useState('');
  const [evidencePhotos, setEvidencePhotos] = useState([]);
  const [saving, setSaving] = useState(false);

  const toggleItem = (list, setList, item) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleEvidenceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || evidencePhotos.length >= 2) return;
    try {
      const base64 = await compressImageToBase64(file, 640, 0.6);
      setEvidencePhotos((prev) => [...prev, base64]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newService = {
        id: `srv-${Date.now()}`,
        modality,
        date,
        mileage: Number(mileage) || 0,
        nextServiceDate,
        nextServiceMileage: Number(nextServiceMileage) || 0,
        oilChanged,
        oilDetail: oilChanged ? oilDetail.trim() : '',
        filters,
        otherServices,
        findings: findings.trim(),
        notes: notes.trim(),
        evidencePhotos,
      };
      const updatedServices = [newService, ...(vehicle.services || [])];
      const vehicleRef = doc(db, 'artifacts', appId, 'public', 'data', 'vehicles', vehicle.id);
      await updateDoc(vehicleRef, { services: updatedServices });
      onSaved();
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Registrar Servicio</h3>
            <p className="text-xs text-cyan-400">
              {vehicle.brandModel} ({vehicle.plate})
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Modalidad */}
          <div className="grid grid-cols-2 gap-2">
            {['Taller Fijo', 'Unidad Móvil'].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setModality(m)}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  modality === m
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Kilometraje</label>
              <input
                type="number"
                required
                value={mileage}
                onChange={(e) => {
                  setMileage(e.target.value);
                  if (e.target.value) setNextServiceMileage(String(Number(e.target.value) + 10000));
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Próximo (Fecha)</label>
              <input
                type="date"
                value={nextServiceDate}
                onChange={(e) => setNextServiceDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Próximo (KM)</label>
              <input
                type="number"
                value={nextServiceMileage}
                onChange={(e) => setNextServiceMileage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Cambio de Aceite</span>
              <button
                type="button"
                onClick={() => setOilChanged(!oilChanged)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                  oilChanged ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    oilChanged ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            {oilChanged && (
              <input
                type="text"
                value={oilDetail}
                onChange={(e) => setOilDetail(e.target.value)}
                placeholder="Especificación del aceite..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            )}
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Filtros Cambiados</label>
            <div className="grid grid-cols-2 gap-2">
              {FILTER_OPTIONS.map((item) => {
                const active = filters.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleItem(filters, setFilters, item)}
                    className={`px-2.5 py-2 rounded-xl text-xs border text-left flex items-center gap-1.5 ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${active ? 'opacity-100' : 'opacity-20'}`} />
                    {item.replace('Filtro de ', '')}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Otros Servicios</label>
            <div className="flex flex-wrap gap-1.5">
              {OTHER_SERVICES_OPTIONS.map((item) => {
                const active = otherServices.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleItem(otherServices, setOtherServices, item)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs text-amber-300 block mb-1">
              Hallazgos / Recomendaciones Técnicas (activa recordatorios)
            </label>
            <textarea
              rows={2}
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              placeholder="Ej: Pastillas al 30%, revisar en 3,000 km..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Notas generales</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Comentarios del trabajo realizado..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          {/* Fotos de evidencia (hasta 2) */}
          <div>
            <label className="text-xs text-slate-400 block mb-1.5">
              Fotos de Evidencia ({evidencePhotos.length}/2)
            </label>
            <div className="flex items-center gap-2">
              {evidencePhotos.map((img, idx) => (
                <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-700">
                  <img src={img} alt="Evidencia" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setEvidencePhotos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-0.5 right-0.5 p-0.5 bg-black/70 rounded-full text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {evidencePhotos.length < 2 && (
                <label className="w-16 h-16 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-400 hover:text-cyan-400 cursor-pointer">
                  <Camera className="w-5 h-5" />
                  <span className="text-[9px] mt-0.5">Subir</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEvidenceUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 rounded-xl"
          >
            {saving ? 'Guardando...' : 'Guardar Servicio'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: STICKER QR IMPRIMIBLE
// ============================================================================
function QrStickerModal({ vehicle, settings, onClose }) {
  const shareUrl = buildVehicleShareUrl(vehicle.plate);
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=${encodeURIComponent(
    shareUrl
  )}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-5 space-y-4">
        <div className="flex items-center justify-between print:hidden">
          <h3 className="text-base font-bold text-white">Sticker QR del Vehículo</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white text-slate-900 rounded-2xl p-5 text-center border-4 border-cyan-600 shadow-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-white text-xs font-extrabold tracking-wider uppercase mb-3">
            <Wrench className="w-3.5 h-3.5 text-cyan-400" />
            {settings.workshopName}
          </div>
          <div className="bg-white p-2 rounded-xl inline-block border border-slate-200 mb-2">
            <img src={qrImgUrl} alt={`QR ${vehicle.plate}`} className="w-44 h-44 mx-auto" />
          </div>
          <p className="text-lg font-black tracking-widest text-slate-900">{vehicle.plate}</p>
          <p className="text-xs font-bold text-slate-600 uppercase">
            {vehicle.brandModel} {vehicle.year}
          </p>
          <p className="mt-2 text-[11px] font-semibold text-cyan-800 bg-cyan-50 py-1.5 px-2 rounded-lg">
            Escanea tu historial de mantenimiento
          </p>
        </div>

        <div className="flex gap-2.5 print:hidden">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300"
          >
            Cerrar
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PANEL TALLER - CONFIGURACIÓN
// ============================================================================
function SettingsPanel({ settings, onSave, onSeedDemo }) {
  const [workshopName, setWorkshopName] = useState(settings.workshopName || '');
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber || '');
  const [email, setEmail] = useState(settings.email || '');
  const [location, setLocation] = useState(settings.location || '');
  const [adminPin, setAdminPin] = useState(settings.adminPin || '1234');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      workshopName: workshopName.trim() || 'Taller 3L',
      whatsappNumber: whatsappNumber.trim(),
      email: email.trim(),
      location: location.trim(),
      adminPin: adminPin.trim() || '1234',
    });
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-white">Configuración de {settings.workshopName}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Nombre del Taller</label>
            <input
              type="text"
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">WhatsApp (con 506)</label>
            <input
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Correo Electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Ubicación</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">PIN de Acceso</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 rounded-xl"
        >
          Guardar Cambios
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-white">Datos de Demostración</h4>
          <p className="text-xs text-slate-400">
            Carga 2 vehículos (VW Gol Trend 2016 y Toyota RAV4 2020) y 2 citas de prueba.
          </p>
        </div>
        <button
          onClick={onSeedDemo}
          className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-bold shrink-0"
        >
          Cargar Datos de Ejemplo
        </button>
      </div>
    </div>
  );
}