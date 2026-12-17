import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  Wrench, MapPin, Phone, Search, Calendar, User, CheckCircle2, 
  Settings, ExternalLink, QrCode, Shield, Clock, AlertCircle, 
  ChevronRight, ArrowRight, Share2, FileText, Plus, Navigation, Lock
} from 'lucide-react';

// --- CONEXIÓN A SUPABASE ---
const supabaseUrl = 'https://fhyyzdpolbdoqrowfpyw.supabase.co';
const supabaseAnonKey = 'sb_publishable_-0kaGsEYyiIsr5AUm-BzNg_nmivU1u3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- CONFIGURACIÓN INICIAL ---
const INITIAL_SETTINGS = {
  workshopName: 'Taller 3L',
  whatsappNumber: '50684469421',
  email: 'contacto@taller3l.com',
  location: 'Puriscal, Costa Rica',
  adminPin: '1234',
};

const INITIAL_VEHICLES = [
  {
    id: 1,
    plate: '852147',
    make: 'Toyota',
    model: 'Hilux 2.8 4x4',
    year: '2021',
    vin: '',
    fuelLevel: '1/2',
    modality: 'Taller Fijo Especializado',
    date: '2026-10-18',
    mileage: '85,400 km',
    nextServiceMileage: '90,400 km',
    nextServiceDate: '2027-04-18',
    oilDetails: '7 cuartos aceite sintético Petro-Canada 5W-30',
    materialsList: 'Filtro de aceite, filtro de combustible, filtro de aire, filtro de cabina',
    laborCost: '₡35,000',
    totalCost: '₡125,000',
    diagnosticPdfUrl: '',
    clientName: 'Ejemplo Cliente',
    clientPhone: '',
    serviceType: 'Mantenimiento preventivo completo (Filtro aceite, combustible, aire, cabina + Cambio fluido sintético)',
    findings: 'Pastillas delanteras al 30% de vida útil. Se recomienda programar cambio en 3,000 km. Llantas traseras con desgaste regular.',
    photos: [
      'https://images.unsplash.com/photo-1587413267604-3e9129442b5f?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1486006937550-c146045f6903?auto=format&fit=crop&q=80&w=600'
    ],
    status: 'Completado'
  }
];

const INITIAL_BOOKINGS = [
  {
    id: 1,
    clientName: 'Carlos Morales',
    phone: '50688112233',
    modality: 'Taller Fijo',
    vehicle: 'Toyota Yaris 2017',
    date: '2026-10-24',
    time: '08:00',
    notes: 'Cambio de aceite y revisión de frenos.',
    status: 'Confirmada'
  }
];

export default function App() {
  const [view, setView] = useState('home');
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [vehicles, setVehicles] = useState(() => {
    const saved = localStorage.getItem('taller3l_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('taller3l_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('taller3l_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [searchPlate, setSearchPlate] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [modality, setModality] = useState('Taller Fijo');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [address, setAddress] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');

  // Campos de nuevo vehículo / servicio
  const [newPlate, setNewPlate] = useState('');
  const [newMake, setNewMake] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newVin, setNewVin] = useState('');
  const [newFuelLevel, setNewFuelLevel] = useState('1/2');
  const [newModality, setNewModality] = useState('Taller Fijo Especializado');
  const [newMileage, setNewMileage] = useState('');
  const [newNextServiceMileage, setNewNextServiceMileage] = useState('');
  const [newNextServiceDate, setNewNextServiceDate] = useState('');
  const [newOilDetails, setNewOilDetails] = useState('');
  const [newMaterialsList, setNewMaterialsList] = useState('');
  const [newLaborCost, setNewLaborCost] = useState('');
  const [newTotalCost, setNewTotalCost] = useState('');
  const [newDiagnosticPdfUrl, setNewDiagnosticPdfUrl] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newServiceType, setNewServiceType] = useState('Mantenimiento preventivo completo');
  const [newFindings, setNewFindings] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  useEffect(() => {
    const cargarDesdeSupabase = async () => {
      const { data, error } = await supabase
        .from('vehiculos')
        .select('*')
        .order('id', { ascending: false });

      if (!error && data && data.length > 0) {
        setVehicles(data);
      }
    };
    cargarDesdeSupabase();
  }, []);

  useEffect(() => {
    localStorage.setItem('taller3l_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('taller3l_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('taller3l_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const plateParam = params.get('placa');
    if (plateParam) {
      setSearchPlate(plateParam.toUpperCase());
      const found = vehicles.find(v => v.plate.toUpperCase() === plateParam.toUpperCase());
      setSelectedVehicle(found || null);
      setView('client');
    }
  }, [vehicles]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === settings.adminPin) {
      setIsAdminAuth(true);
      setErrorMsg('');
      setView('admin');
    } else {
      setErrorMsg('PIN incorrecto. Intenta con 1234');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleanPlate = searchPlate.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const { data, error } = await supabase
      .from('vehiculos')
      .select('*')
      .eq('plate', cleanPlate);

    if (!error && data && data.length > 0) {
      setSelectedVehicle(data[0]);
      return;
    }

    const found = vehicles.find(v => v.plate.toUpperCase() === cleanPlate);
    setSelectedVehicle(found || null);
  };

  const handleCreateBooking = (e) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !bookingDate) {
      alert('Por favor completa los campos obligatorios para agendar.');
      return;
    }

    const newBooking = {
      id: Date.now(),
      clientName,
      phone: clientPhone,
      modality,
      vehicle: vehicleInfo,
      date: bookingDate,
      time: bookingTime,
      address: modality === 'Unidad Móvil' ? address : undefined,
      notes: bookingNotes,
      status: 'Confirmada'
    };

    setBookings([newBooking, ...bookings]);

    const msg = `¡Hola ${clientName}! Hemos recibido tu solicitud para ${modality}.\n\n` +
                `Vehículo: ${vehicleInfo || 'No especificado'}\n` +
                `Fecha: ${bookingDate} a las ${bookingTime || 'Por definir'}\n` +
                (modality === 'Unidad Móvil' ? `Dirección: ${address}\n` : '') +
                `Te contactaremos pronto. Saludos de ${settings.workshopName}.`;
    
    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    resetBookingForm();
  };

  const resetBookingForm = () => {
    setClientName('');
    setClientPhone('');
    setVehicleInfo('');
    setBookingDate('');
    setBookingTime('');
    setAddress('');
    setBookingNotes('');
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!newPlate || !newMake || !newModel) {
      alert('Completa al menos la placa, marca y modelo.');
      return;
    }

    const cleanPlate = newPlate.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const newVeh = {
      plate: cleanPlate,
      make: newMake,
      model: newModel,
      year: newYear || '',
      vin: newVin || '',
      fuelLevel: newFuelLevel || '',
      modality: newModality,
      date: new Date().toISOString().split('T')[0],
      mileage: newMileage || '',
      nextServiceMileage: newNextServiceMileage || '',
      nextServiceDate: newNextServiceDate || '',
      oilDetails: newOilDetails || '',
      materialsList: newMaterialsList || '',
      laborCost: newLaborCost || '',
      totalCost: newTotalCost || '',
      diagnosticPdfUrl: newDiagnosticPdfUrl || '',
      clientName: newClientName || '',
      clientPhone: newClientPhone || '',
      serviceType: newServiceType,
      findings: newFindings || 'Sin hallazgos adicionales registrados.',
      photos: newPhotoUrl ? [newPhotoUrl] : [],
      status: 'Completado'
    };

    const { data, error } = await supabase
      .from('vehiculos')
      .insert([newVeh])
      .select();

    if (error) {
      console.error('Error guardando en Supabase:', error.message);
      setVehicles([{ ...newVeh, id: Date.now() }, ...vehicles]);
      alert('Se guardó en este equipo, pero hubo un detalle con Supabase: ' + error.message);
    } else if (data && data.length > 0) {
      setVehicles([data[0], ...vehicles]);
      alert('Vehículo e historial guardados en la nube exitosamente.');
    }

    setNewPlate('');
    setNewMake('');
    setNewModel('');
    setNewYear('');
    setNewVin('');
    setNewMileage('');
    setNewNextServiceMileage('');
    setNewNextServiceDate('');
    setNewOilDetails('');
    setNewMaterialsList('');
    setNewLaborCost('');
    setNewTotalCost('');
    setNewDiagnosticPdfUrl('');
    setNewClientName('');
    setNewClientPhone('');
    setNewFindings('');
    setNewPhotoUrl('');
  };

  const handleUpdateStatus = (bookingId, newStatus) => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
  };

  const renderNavbar = () => (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          onClick={() => { setView('home'); setSelectedVehicle(null); }} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Wrench className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white group-hover:text-amber-400 transition-colors">
              {settings.workshopName}
            </h1>
            <p className="text-xs text-slate-400 -mt-1 hidden sm:block">
              {settings.location}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => { setView('client'); setSelectedVehicle(null); }}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              view === 'client' 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Consulta tu Vehículo
          </button>

          <button
            onClick={() => setView('scanner')}
            className={`p-2 rounded-lg transition-colors ${
              view === 'scanner' 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title="Escanear sticker"
          >
            <QrCode className="w-5 h-5" />
          </button>

          {isAdminAuth ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('admin')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors"
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Panel Taller</span>
              </button>
              <button
                onClick={() => { setIsAdminAuth(false); setView('home'); }}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Salir del Panel"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setView('admin')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Admin</span>
            </button>
          )}

          <a
            href={`https://wa.me/${settings.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
            title="WhatsApp"
          >
            <Phone className="w-5 h-5" />
          </a>
        </div>
      </div>
    </header>
  );

  const renderHome = () => (
    <div className="space-y-12 py-8 px-4 max-w-7xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700/50 p-6 sm:p-12 shadow-2xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Plataforma Digital de Mantenimiento
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
              Control total para tu vehículo en <span className="text-amber-500">{settings.workshopName}</span>
            </h1>

            <p className="text-slate-400 text-lg leading-relaxed max-w-xl">
              Accede al historial completo de tus mantenimientos, ya sea en nuestro Taller Fijo o con nuestra Unidad Móvil. Agiliza citas en segundos.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div 
                onClick={() => { setModality('Taller Fijo'); setView('client'); }}
                className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-500/50 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3 text-amber-400 mb-2">
                  <div className="p-2 rounded-lg bg-amber-500/10 group-hover:scale-110 transition-transform">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-white">Taller Fijo</span>
                </div>
                <p className="text-xs text-slate-400">Atención especializada en instalaciones</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <span>Agendar Cita</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              <div 
                onClick={() => { setModality('Unidad Móvil'); setView('client'); }}
                className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-500/50 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3 text-amber-400 mb-2">
                  <div className="p-2 rounded-lg bg-amber-500/10 group-hover:scale-110 transition-transform">
                    <Navigation className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-white">Unidad Móvil</span>
                </div>
                <p className="text-xs text-slate-400">Servicio a domicilio donde estés</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-400">
                  <span>Solicitar Servicio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-500 to-indigo-500 opacity-20 blur-xl"></div>
            <div className="relative rounded-2xl bg-slate-950/90 border border-slate-800 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-xs font-mono text-slate-500">Demo Live</span>
              </div>

              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 mb-1">Buscar vehículo por placa:</div>
                  <div className="font-mono text-lg text-amber-400 font-bold bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                    852147
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Diagnóstico:</span>
                    <span className="text-amber-400 font-semibold text-xs bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      Mantenimiento Preventivo
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    Pastillas delanteras al 30% de vida útil. Se recomienda programar cambio en 3,000 km.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button 
                    onClick={() => { setView('client'); }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all"
                  >
                    <span>Consultar tu propia placa</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Franja de Respaldo y Marcas Aliadas */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Respaldo y marcas aliadas:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-extrabold tracking-wide text-red-400">
            PETRO-CANADA
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-extrabold tracking-wide text-amber-400">
            GRC <span className="text-xs font-normal text-slate-400">Pastillas de Freno</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-extrabold tracking-wide text-white">
            WÜRTH
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-red-500/30 text-sm font-extrabold tracking-wide text-red-500">
            LOTOS <span className="text-xs font-bold text-slate-200">FILTERS</span>
          </div>
        </div>
      </div>

      {/* Boletín e Información Técnica: FILTRADO */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                FILTRADO <span className="text-orange-400 font-normal text-sm">| Noticias de filtración para motores</span>
              </h2>
              <p className="text-xs text-slate-400">
                Boletín de Filtración para Motores de Combustión Interna • Edición octubre–diciembre 2026
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-300 text-xs font-semibold self-start sm:self-auto">
            Información Técnica
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Costa Rica y Región</span>
            <h3 className="text-sm font-bold text-white">Más autos chinos en el parque vehicular</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              En octubre de 2026, China representó el 34% de las importaciones de vehículos en Costa Rica, impulsando la demanda de nuevas referencias de filtros. Además, Inchcape inauguró su Hub Centre regional en Panamá Pacífico.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">Diésel y Emisiones</span>
            <h3 className="text-sm font-bold text-white">Atención a los filtros DPF en Toyota</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Motores diésel 1GD-FTV (2.8 L) y 2GD-FTV (2.4 L) de Hilux, Fortuner y Prado (2015–2020) mantienen alta demanda de limpieza y mantenimiento de DPF tras el acuerdo por fallas en Australia.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Lanzamientos y Red</span>
            <h3 className="text-sm font-bold text-white">Inversiones y nuevos filtros en las Américas</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hengst abrió planta en Monterrey (México) y MANN+HUMMEL invertirá cerca de €4 millones en su hub de Cartagena (Colombia) para abastecer Centroamérica y el Caribe.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Expediente Digital Transparente</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Sin papeles perdidos. Cada servicio queda registrado con su histórico, kilometraje y recomendaciones técnicas para evitar sorpresas.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Sticker QR Inteligente</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Vinculamos tu vehículo a un código QR único. Escanéalo en cualquier momento para ver tu historial mecánico directamente desde tu celular.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Agendamiento sin Fricción</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Solicita citas en modalidad Taller Fijo o a Domicilio. El sistema envía los detalles directamente al WhatsApp de nuestro equipo técnico.
          </p>
        </div>
      </div>
    </div>
  );

  const renderClient = () => (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Consulta tu Historial Mecánico</h2>
          <p className="text-sm text-slate-400">
            Ingresa el número de placa de tu vehículo sin guiones ni espacios.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchPlate}
              onChange={(e) => setSearchPlate(e.target.value.toUpperCase())}
              placeholder="Ej: BZB703"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono uppercase tracking-wider"
              maxLength={8}
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors"
          >
            Buscar
          </button>
        </form>

        {selectedVehicle && (
          <div className="mt-8 p-6 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {selectedVehicle.modality}
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <h3 className="text-2xl font-bold text-white font-mono">{selectedVehicle.plate}</h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase">
                    {selectedVehicle.status}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-0.5">
                  {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year ? `(${selectedVehicle.year})` : ''}
                </p>
                {selectedVehicle.vin && (
                  <p className="text-xs text-slate-500 font-mono mt-0.5">VIN: {selectedVehicle.vin}</p>
                )}
              </div>

              <div className="text-right space-y-1">
                <div className="text-sm text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 inline-block">
                  Fecha: {selectedVehicle.date}
                </div>
                {selectedVehicle.fuelLevel && (
                  <div className="text-xs text-slate-400">
                    Combustible al ingreso: <strong className="text-white">{selectedVehicle.fuelLevel}</strong>
                  </div>
                )}
              </div>
            </div>

            {(selectedVehicle.mileage || selectedVehicle.nextServiceMileage || selectedVehicle.nextServiceDate) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedVehicle.mileage && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Kilometraje actual</span>
                    <span className="text-base font-bold text-white font-mono">{selectedVehicle.mileage}</span>
                  </div>
                )}
                {selectedVehicle.nextServiceMileage && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <span className="block text-[11px] uppercase tracking-wider text-amber-400 font-semibold">Próximo cambio (km)</span>
                    <span className="text-base font-bold text-amber-300 font-mono">{selectedVehicle.nextServiceMileage}</span>
                  </div>
                )}
                {selectedVehicle.nextServiceDate && (
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Próxima revisión</span>
                    <span className="text-base font-bold text-white font-mono">{selectedVehicle.nextServiceDate}</span>
                  </div>
                )}
              </div>
            )}

            {/* Desglose de Aceite, Materiales y Costos */}
            {(selectedVehicle.oilDetails || selectedVehicle.materialsList || selectedVehicle.laborCost || selectedVehicle.totalCost) && (
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Detalle de Mantenimiento y Costos
                </h4>

                {selectedVehicle.oilDetails && (
                  <div className="text-sm text-slate-200">
                    <span className="text-slate-400 font-semibold">Aceite / Fluidos: </span>
                    {selectedVehicle.oilDetails}
                  </div>
                )}

                {selectedVehicle.materialsList && (
                  <div className="text-sm text-slate-200 space-y-1">
                    <span className="text-slate-400 font-semibold block">Materiales y trabajos detallados:</span>
                    <p className="whitespace-pre-line bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs leading-relaxed font-mono">
                      {selectedVehicle.materialsList}
                    </p>
                  </div>
                )}

                {(selectedVehicle.laborCost || selectedVehicle.totalCost) && (
                  <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-800 text-sm">
                    {selectedVehicle.laborCost && (
                      <div>
                        <span className="text-slate-400">Mano de obra: </span>
                        <strong className="text-white font-mono">{selectedVehicle.laborCost}</strong>
                      </div>
                    )}
                    {selectedVehicle.totalCost && (
                      <div className="ml-auto">
                        <span className="text-slate-400">Total a pagar: </span>
                        <strong className="text-emerald-400 font-mono text-base">{selectedVehicle.totalCost}</strong>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Trabajo Realizado
                </h4>
                <p className="text-sm text-slate-200 leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                  {selectedVehicle.serviceType}
                </p>

                <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 pt-2">
                  Hallazgos y Recomendaciones
                </h4>
                <p className="text-sm text-amber-100/90 leading-relaxed bg-amber-500/5 p-4 rounded-xl border border-amber-500/10">
                  {selectedVehicle.findings}
                </p>

                {selectedVehicle.diagnosticPdfUrl && (
                  <div className="pt-2">
                    <a
                      href={selectedVehicle.diagnosticPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-400 text-sm font-semibold transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Ver reporte de diagnóstico (PDF)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {selectedVehicle.photos && selectedVehicle.photos.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Evidencia Visual
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedVehicle.photos.map((photo, index) => (
                      <a 
                        key={index}
                        href={photo} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 hover:scale-105 transition-transform"
                      >
                        <img src={photo} alt="Evidencia mecánica" className="w-full h-32 object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Agendar una Nueva Cita</h2>
          <p className="text-sm text-slate-400">
            Selecciona la modalidad y déjanos tus datos. Te confirmaremos por WhatsApp.
          </p>
        </div>

        <form onSubmit={handleCreateBooking} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setModality('Taller Fijo')}
              className={`p-4 rounded-xl border text-left transition-all ${
                modality === 'Taller Fijo'
                  ? 'bg-amber-500/10 border-amber-500 text-white'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>Taller Fijo</span>
              </div>
              <p className="text-xs opacity-75">Asistencia presencial</p>
            </button>

            <button
              type="button"
              onClick={() => setModality('Unidad Móvil')}
              className={`p-4 rounded-xl border text-left transition-all ${
                modality === 'Unidad Móvil'
                  ? 'bg-amber-500/10 border-amber-500 text-white'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 font-bold mb-1">
                <Navigation className="w-4 h-4 text-amber-400" />
                <span>Unidad Móvil</span>
              </div>
              <p className="text-xs opacity-75">Servicio a Domicilio</p>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej: Juan Pérez"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                WhatsApp de Contacto *
              </label>
              <input
                type="tel"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Ej: 88889999"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                Vehículo (Placa / Modelo) *
              </label>
              <input
                type="text"
                required
                value={vehicleInfo}
                onChange={(e) => setVehicleInfo(e.target.value)}
                placeholder="Ej: 852147 - Toyota Hilux"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors text-sm"
              />
            </div>

            {modality === 'Unidad Móvil' ? (
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                  Dirección exacta de cobertura *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: Barrio El Carmen, Puriscal"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors text-sm"
                />
              </div>
            ) : null}

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                Fecha Preferida *
              </label>
              <input
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                Hora Preferida
              </label>
              <input
                type="time"
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500 transition-colors text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
              Notas adicionales del servicio
            </label>
            <textarea
              rows="2"
              value={bookingNotes}
              onChange={(e) => setBookingNotes(e.target.value)}
              placeholder="Describe brevemente qué requiere tu vehículo..."
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
          >
            <Phone className="w-5 h-5" />
            <span>Confirmar Cita por WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  );

  const renderScanner = () => (
    <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-8">
      <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 animate-pulse">
        <QrCode className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Lector de Sticker QR</h2>
        <p className="text-slate-400">
          Si cuentas con un QR de tu vehículo, escanéalo con la cámara de tu celular. El enlace te dirigirá automáticamente al historial de tu matrícula.
        </p>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="w-48 h-48 mx-auto bg-white p-4 rounded-2xl flex items-center justify-center shadow-xl">
          <QrCode className="w-full h-full text-slate-950" />
        </div>
        <p className="text-xs font-mono text-slate-500">
          Soporte universal para lectura directa de URL
        </p>
      </div>
    </div>
  );

  const renderAdmin = () => (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-12">
      {!isAdminAuth ? (
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center gap-3 text-amber-500">
            <Lock className="w-8 h-8" />
            <h2 className="text-2xl font-bold text-white">Acceso al Panel</h2>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Ingresa tu PIN (Predeterminado: 1234)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-center text-lg tracking-widest font-mono"
            />
            {errorMsg && <p className="text-red-400 text-sm text-center">{errorMsg}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors"
            >
              Desbloquear Panel
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
            <div>
              <h2 className="text-3xl font-bold text-white">Panel de Control Taller 3L</h2>
              <p className="text-slate-400">Administra citas, vehículos y reportes técnicos</p>
            </div>
            
            <button
              onClick={() => {
                const newPhone = prompt('Nuevo teléfono WhatsApp:', settings.whatsappNumber);
                if (newPhone) setSettings({ ...settings, whatsappNumber: newPhone });
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              <span>Configuración</span>
            </button>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-500" />
              <span>Agenda y Solicitudes de Citas</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookings.map(book => (
                <div key={book.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {book.modality}
                      </span>
                      <h4 className="text-lg font-bold text-white mt-1">{book.clientName}</h4>
                      <p className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-emerald-500" />
                        {book.phone}
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/${book.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-colors"
                      title="Contactar al cliente"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-900 text-xs space-y-1 text-slate-300">
                    <p><strong className="text-slate-500">Vehículo:</strong> {book.vehicle}</p>
                    <p><strong className="text-slate-500">Fecha:</strong> {book.date} {book.time ? `a las ${book.time}` : ''}</p>
                    {book.address && <p><strong className="text-slate-500">Dir:</strong> {book.address}</p>}
                    <p className="border-t border-slate-900 pt-1 mt-1 text-slate-400">{book.notes}</p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleUpdateStatus(book.id, 'Confirmada')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        book.status === 'Confirmada'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      Confirmada
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(book.id, 'Completada')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        book.status === 'Completada'
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      Completada
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
            <div>
              <h3 className="text-xl font-bold text-white">Registrar Nuevo Servicio / Vehículo</h3>
              <p className="text-sm text-slate-400">
                Esto generará un registro completo en Supabase con año, aceite, materiales, mano de obra y total.
              </p>
            </div>

            <form onSubmit={handleAddVehicle} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Placa *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPlate}
                    onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                    placeholder="Ej: BZB703"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono uppercase text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Marca *
                  </label>
                  <input
                    type="text"
                    required
                    value={newMake}
                    onChange={(e) => setNewMake(e.target.value)}
                    placeholder="Ej: Jeep"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    placeholder="Ej: Wrangler Sport"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Año
                  </label>
                  <input
                    type="text"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    placeholder="Ej: 2012"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Modalidad
                  </label>
                  <select
                    value={newModality}
                    onChange={(e) => setNewModality(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  >
                    <option value="Taller Fijo Especializado">Taller Fijo Especializado</option>
                    <option value="Unidad Móvil">Unidad Móvil</option>
                  </select>
                </div>
              </div>

              {/* VIN y Nivel de combustible */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    VIN / Chasis (opcional)
                  </label>
                  <input
                    type="text"
                    value={newVin}
                    onChange={(e) => setNewVin(e.target.value.toUpperCase())}
                    placeholder="Ej: 1C4HJWDG1CL182062"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono uppercase text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Nivel de combustible al ingreso
                  </label>
                  <select
                    value={newFuelLevel}
                    onChange={(e) => setNewFuelLevel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  >
                    <option value="E (Vacío)">E (Vacío)</option>
                    <option value="1/4">1/4</option>
                    <option value="1/2">1/2</option>
                    <option value="3/4">3/4</option>
                    <option value="F (Lleno)">F (Lleno)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Kilometraje actual
                  </label>
                  <input
                    type="text"
                    value={newMileage}
                    onChange={(e) => setNewMileage(e.target.value)}
                    placeholder="Ej: 114,336"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-400 mb-2 font-semibold">
                    Próximo cambio (km)
                  </label>
                  <input
                    type="text"
                    value={newNextServiceMileage}
                    onChange={(e) => setNewNextServiceMileage(e.target.value)}
                    placeholder="Ej: 119,336"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Próxima revisión (fecha)
                  </label>
                  <input
                    type="date"
                    value={newNextServiceDate}
                    onChange={(e) => setNewNextServiceDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              {/* Aceite, Materiales y Costos */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Desglose de Aceite, Materiales y Costos
                </h4>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Aceite / Fluidos (cantidad, marca y viscosidad)
                  </label>
                  <input
                    type="text"
                    value={newOilDetails}
                    onChange={(e) => setNewOilDetails(e.target.value)}
                    placeholder="Ej: 6 cuartos de aceite Petro-Canada 5W-30"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Materiales / Repuestos y trabajos (uno por línea con su precio)
                  </label>
                  <textarea
                    rows="4"
                    value={newMaterialsList}
                    onChange={(e) => setNewMaterialsList(e.target.value)}
                    placeholder={'Ej:\n6 cuartos aceite Petro-Canada 5W-30 - ₡65,340\n1 escaneo y diagnóstico - ₡35,000\n1 FPR limpieza de motor - ₡12,500\n1 filtro IFP 990 - ₡12,500'}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      Mano de obra (₡)
                    </label>
                    <input
                      type="text"
                      value={newLaborCost}
                      onChange={(e) => setNewLaborCost(e.target.value)}
                      placeholder="Ej: ₡35,000"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-emerald-400 mb-2 font-semibold">
                      Total a pagar (₡)
                    </label>
                    <input
                      type="text"
                      value={newTotalCost}
                      onChange={(e) => setNewTotalCost(e.target.value)}
                      placeholder="Ej: ₡125,340"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold font-mono text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Nombre del cliente (opcional)
                  </label>
                  <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="Ej: Guillermo Jiménez"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Teléfono del cliente (opcional)
                  </label>
                  <input
                    type="tel"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    placeholder="Ej: 88889999"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                  Servicio Realizado (Resumen)
                </label>
                <input
                  type="text"
                  value={newServiceType}
                  onChange={(e) => setNewServiceType(e.target.value)}
                  placeholder="Ej: Mantenimiento preventivo completo, escaneo, cambio de aceite"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Hallazgos / Códigos DTC / Recomendaciones
                  </label>
                  <textarea
                    rows="3"
                    value={newFindings}
                    onChange={(e) => setNewFindings(e.target.value)}
                    placeholder="Ej: P06DD presión de aceite, P0420/P0430 catalizadores..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      URL de Foto (Evidencia)
                    </label>
                    <input
                      type="url"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="https://ejemplo.com/foto.jpg"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      URL de PDF de diagnóstico (opcional)
                    </label>
                    <input
                      type="url"
                      value={newDiagnosticPdfUrl}
                      onChange={(e) => setNewDiagnosticPdfUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all shadow-lg shadow-amber-500/10"
              >
                Guardar Registro y Vincular a QR
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {renderNavbar()}

      <main className="min-h-[calc(100vh-64px)]">
        {view === 'home' && renderHome()}
        {view === 'client' && renderClient()}
        {view === 'scanner' && renderScanner()}
        {view === 'admin' && renderAdmin()}
      </main>

      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-500 bg-slate-950">
        <p>© {new Date().getFullYear()} {settings.workshopName}. Todos los derechos reservados.</p>
        <p className="mt-1">Plataforma digital integrada para control técnico y agendamiento.</p>
      </footer>
    </div>
  );
}
