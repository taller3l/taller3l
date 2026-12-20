import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  Wrench, MapPin, Phone, Search, Calendar, User, CheckCircle2, 
  Settings, ExternalLink, QrCode, Shield, Clock, AlertCircle, 
  ChevronRight, ArrowRight, Share2, FileText, Plus, Navigation, Lock, Image, Trash2
} from 'lucide-react';

// --- CONEXIÓN A SUPABASE ---
const supabaseUrl = 'https://fhyyzdpolbdoqrowfpyw.supabase.co';
const supabaseAnonKey = 'sb_publishable_-0kaGsEYyiIsr5AUm-BzNg_nmivU1u3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const MAX_CITAS_DIARIAS = 5;
const GOOGLE_CALENDAR_EMAIL = 'taller3l@gmail.com';

// --- COMPONENTE INTEGRADO DE CÓDIGO QR ---
function CodigoQR() {
  const urlApp = 'https://taller3l.vercel.app';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(urlApp)}`;

  const handleImprimir = () => {
    window.print();
  };

  const handleDescargar = async () => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'QR-Taller-3L.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      window.open(qrUrl, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 max-w-sm mx-auto text-center border border-slate-200 print:shadow-none print:border-2 print:border-slate-900">
      <h3 className="text-xl font-bold text-slate-900">Taller 3L</h3>
      <p className="text-sm text-slate-600 mb-4">
        Escanea para consultar el historial de tu vehículo
      </p>

      <div className="bg-white p-3 rounded-2xl inline-block border border-slate-200 mb-4">
        <img
          src={qrUrl}
          alt="Código QR Taller 3L"
          className="w-56 h-56 mx-auto"
        />
      </div>

      <p className="text-xs font-bold text-slate-800 mb-1">taller3l.vercel.app</p>
      <p className="text-xs text-slate-500 mb-5">Tel: 8446-9421 · Puriscal</p>

      <div className="flex gap-3 justify-center print:hidden">
        <button
          type="button"
          onClick={handleDescargar}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold px-4 py-2 rounded-xl transition"
        >
          Descargar PNG
        </button>
        <button
          type="button"
          onClick={handleImprimir}
          className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-4 py-2 rounded-xl transition"
        >
          Imprimir
        </button>
      </div>
    </div>
  );
}

// --- UTILIDAD PARA ENLACE DE GOOGLE CALENDAR ---
function crearEnlaceGoogleCalendar(cita) {
  if (!cita.date) return '#';
  const fechaLimpia = cita.date.replace(/-/g, '');
  const horaBase = cita.time || '08:00';
  const [hh, mm] = horaBase.split(':');
  const inicio = `${fechaLimpia}T${hh.padStart(2, '0')}${(mm || '00').padStart(2, '0')}00`;
  const finHora = String(Number(hh) + 1).padStart(2, '0');
  const fin = `${fechaLimpia}T${finHora}${(mm || '00').padStart(2, '0')}00`;

  const titulo = encodeURIComponent(`Cita ${cita.modality} - ${cita.vehicle || 'Vehículo'} (${cita.clientName})`);
  const detalles = encodeURIComponent(
    `Cliente: ${cita.clientName}\nTeléfono: ${cita.phone}\nModalidad: ${cita.modality}\nVehículo: ${cita.vehicle || 'No especificado'}` +
    (cita.address ? `\nDirección: ${cita.address}` : '') +
    (cita.notes ? `\nNotas: ${cita.notes}` : '')
  );
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}&dates=${inicio}/${fin}&details=${detalles}&add=${GOOGLE_CALENDAR_EMAIL}`;
}

// --- CONFIGURACIÓN INICIAL ---
const INITIAL_SETTINGS = {
  workshopName: 'Taller 3L',
  whatsappNumber: '50684469421',
  email: 'taller3l@gmail.com',
  location: 'Puriscal, Costa Rica',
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
    laborCost: '',
    totalCost: '',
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

const INITIAL_BOOKINGS = [];

// Mapea una fila de Supabase (tabla citas) al formato usado por la app
function mapCitaFromDb(row) {
  return {
    id: row.id,
    clientName: row.cliente || '',
    phone: row.telefono || '',
    modality: row.modalidad || 'Taller Fijo',
    vehicle: row.vehiculo ? `${row.placa ? row.placa + ' - ' : ''}${row.vehiculo}` : (row.placa || ''),
    plate: row.placa || '',
    date: row.fecha || '',
    time: row.hora || '',
    address: row.direccion || '',
    notes: row.notas || row.servicio || '',
    status: row.estado || 'Pendiente',
  };
}

export default function App() {
  const [view, setView] = useState('home');
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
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
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [editingId, setEditingId] = useState(null);

  // Estados del formulario de citas
  const [modality, setModality] = useState('Taller Fijo');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('08:00');
  const [address, setAddress] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [citasDelDia, setCitasDelDia] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Campos de nuevo vehículo / servicio (o edición)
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
  const [newPhotoUrls, setNewPhotoUrls] = useState([]);
  const [extraPhotoInput, setExtraPhotoInput] = useState('');

  // Subida directa a Supabase Storage (bucket: expedientes)
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const subirArchivoAExpedientes = async (file, type) => {
    const cleanPlate = (newPlate || 'sin-placa').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const ext = file.name.split('.').pop() || (type === 'pdf' ? 'pdf' : 'jpg');
    const fileName = `${cleanPlate}/${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('expedientes')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from('expedientes')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleUploadPhotos = async (filesList) => {
    const files = Array.from(filesList || []);
    if (files.length === 0) return;

    setUploadingPhoto(true);
    const uploadedUrls = [];

    try {
      for (const file of files) {
        const url = await subirArchivoAExpedientes(file, 'photo');
        uploadedUrls.push(url);
      }
      setNewPhotoUrls(prev => [...prev, ...uploadedUrls]);
    } catch (err) {
      alert('Error subiendo foto(s): ' + err.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadPdf = async (file) => {
    if (!file) return;
    setUploadingPdf(true);
    try {
      const url = await subirArchivoAExpedientes(file, 'pdf');
      setNewDiagnosticPdfUrl(url);
    } catch (err) {
      alert('Error subiendo PDF: ' + err.message);
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleAddManualPhotoUrl = () => {
    const clean = extraPhotoInput.trim();
    if (!clean) return;
    setNewPhotoUrls(prev => [...prev, clean]);
    setExtraPhotoInput('');
  };

  const handleRemovePhotoAt = (index) => {
    setNewPhotoUrls(prev => prev.filter((_, idx) => idx !== index));
  };

  // Revisar si ya hay sesión activa de Supabase
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) setIsAdminAuth(true);
    };
    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminAuth(!!session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Cargar vehículos desde Supabase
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

  // Cargar citas desde Supabase
  useEffect(() => {
    const cargarCitas = async () => {
      const { data, error } = await supabase
        .from('citas')
        .select('*')
        .order('fecha', { ascending: true })
        .order('hora', { ascending: true });

      if (!error && data) {
        setBookings(data.map(mapCitaFromDb));
      }
    };
    cargarCitas();
  }, []);

  // Verificar cuántos cupos están ocupados en la fecha elegida (máximo 5/día)
  useEffect(() => {
    const verificarCupo = async () => {
      if (!bookingDate) {
        setCitasDelDia(0);
        return;
      }
      const { count, error } = await supabase
        .from('citas')
        .select('*', { count: 'exact', head: true })
        .eq('fecha', bookingDate)
        .neq('estado', 'Cancelada');

      if (!error && typeof count === 'number') {
        setCitasDelDia(count);
      } else {
        const localCount = bookings.filter(b => b.date === bookingDate && b.status !== 'Cancelada').length;
        setCitasDelDia(localCount);
      }
    };
    verificarCupo();
  }, [bookingDate, bookings]);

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
      const cleanPlate = plateParam.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      setSearchPlate(cleanPlate);
      const matches = vehicles.filter(v => (v.plate || '').toUpperCase() === cleanPlate);
      setSelectedVehicles(matches);
      setHasSearched(true);
      setView('client');
    }
  }, [vehicles]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setErrorMsg('');

    const { error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passwordInput,
    });

    setAuthLoading(false);
    if (error) {
      setErrorMsg('Correo o contraseña incorrectos.');
    } else {
      setIsAdminAuth(true);
      setPasswordInput('');
      setView('admin');
    }
  };

  const handleAdminLogout = async () => {
    await supabase.auth.signOut();
    setIsAdminAuth(false);
    setView('home');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleanPlate = searchPlate.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    setHasSearched(true);

    const { data, error } = await supabase
      .from('vehiculos')
      .select('id, plate, make, model, year, vin, fuelLevel, modality, date, mileage, nextServiceMileage, nextServiceDate, oilDetails, materialsList, diagnosticPdfUrl, serviceType, findings, photos, status')
      .eq('plate', cleanPlate)
      .order('id', { ascending: false });

    if (!error && data && data.length > 0) {
      setSelectedVehicles(data);
      return;
    }

    const matches = vehicles.filter(v => (v.plate || '').toUpperCase() === cleanPlate);
    setSelectedVehicles(matches);
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !bookingDate) {
      alert('Por favor completa los campos obligatorios para agendar.');
      return;
    }

    if (citasDelDia >= MAX_CITAS_DIARIAS) {
      alert(`Ya se alcanzó el límite de ${MAX_CITAS_DIARIAS} citas para el ${bookingDate}. Por favor selecciona otra fecha.`);
      return;
    }

    setBookingLoading(true);

    const notasCompletas = modality === 'Unidad Móvil' && address
      ? `Dirección: ${address}${bookingNotes ? ` | ${bookingNotes}` : ''}`
      : bookingNotes;

    const nuevaCitaDb = {
      fecha: bookingDate,
      hora: bookingTime || '08:00',
      modalidad: modality,
      cliente: clientName,
      telefono: clientPhone,
      placa: vehicleInfo.trim().toUpperCase(),
      vehiculo: vehicleInfo.trim(),
      servicio: bookingNotes || 'Revisión / Mantenimiento',
      notas: notasCompletas,
      estado: 'Pendiente'
    };

    let createdBooking = {
      id: Date.now(),
      clientName,
      phone: clientPhone,
      modality,
      vehicle: vehicleInfo,
      date: bookingDate,
      time: bookingTime || '08:00',
      address: modality === 'Unidad Móvil' ? address : '',
      notes: bookingNotes,
      status: 'Pendiente'
    };

    const { data, error } = await supabase
      .from('citas')
      .insert([nuevaCitaDb])
      .select();

    setBookingLoading(false);

    if (error) {
      alert('No se pudo guardar en la nube (se enviará por WhatsApp): ' + error.message);
    } else if (data && data.length > 0) {
      createdBooking = mapCitaFromDb(data[0]);
      if (modality === 'Unidad Móvil' && address) {
        createdBooking.address = address;
      }
    }

    setBookings(prev => [createdBooking, ...prev]);

    const linkCalendar = crearEnlaceGoogleCalendar(createdBooking);
    const msg =
      `¡Hola ${settings.workshopName}! Quiero agendar una cita:\n\n` +
      `• Modalidad: ${modality}\n` +
      `• Cliente: ${clientName}\n` +
      `• Teléfono: ${clientPhone}\n` +
      `• Vehículo / Placa: ${vehicleInfo || 'No especificado'}\n` +
      `• Fecha: ${bookingDate} a las ${bookingTime || '08:00'}\n` +
      (modality === 'Unidad Móvil' ? `• Dirección: ${address}\n` : '') +
      (bookingNotes ? `• Notas: ${bookingNotes}\n` : '') +
      `\nAgregar al calendario (${GOOGLE_CALENDAR_EMAIL}):\n${linkCalendar}`;

    window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    resetBookingForm();
  };

  const resetBookingForm = () => {
    setClientName('');
    setClientPhone('');
    setVehicleInfo('');
    setBookingDate('');
    setBookingTime('08:00');
    setAddress('');
    setBookingNotes('');
  };

  const resetVehicleForm = () => {
    setEditingId(null);
    setNewPlate('');
    setNewMake('');
    setNewModel('');
    setNewYear('');
    setNewVin('');
    setNewFuelLevel('1/2');
    setNewModality('Taller Fijo Especializado');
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
    setNewServiceType('Mantenimiento preventivo completo');
    setNewFindings('');
    setNewPhotoUrls([]);
    setExtraPhotoInput('');
  };

  const handleStartEdit = (veh) => {
    setEditingId(veh.id);
    setNewPlate(veh.plate || '');
    setNewMake(veh.make || '');
    setNewModel(veh.model || '');
    setNewYear(veh.year || '');
    setNewVin(veh.vin || '');
    setNewFuelLevel(veh.fuelLevel || '1/2');
    setNewModality(veh.modality || 'Taller Fijo Especializado');
    setNewMileage(veh.mileage || '');
    setNewNextServiceMileage(veh.nextServiceMileage || '');
    setNewNextServiceDate(veh.nextServiceDate || '');
    setNewOilDetails(veh.oilDetails || '');
    setNewMaterialsList(veh.materialsList || '');
    setNewLaborCost(veh.laborCost || '');
    setNewTotalCost(veh.totalCost || '');
    setNewDiagnosticPdfUrl(veh.diagnosticPdfUrl || '');
    setNewClientName(veh.clientName || '');
    setNewClientPhone(veh.clientPhone || '');
    setNewServiceType(veh.serviceType || '');
    setNewFindings(veh.findings || '');
    setNewPhotoUrls(Array.isArray(veh.photos) ? veh.photos : []);
    setExtraPhotoInput('');

    const formEl = document.getElementById('vehicle-form-section');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartNewServiceForVehicle = (veh) => {
    setEditingId(null);
    setNewPlate(veh.plate || '');
    setNewMake(veh.make || '');
    setNewModel(veh.model || '');
    setNewYear(veh.year || '');
    setNewVin(veh.vin || '');
    setNewFuelLevel('1/2');
    setNewModality(veh.modality || 'Taller Fijo Especializado');
    setNewMileage('');
    setNewNextServiceMileage('');
    setNewNextServiceDate('');
    setNewOilDetails('');
    setNewMaterialsList('');
    setNewLaborCost('');
    setNewTotalCost('');
    setNewDiagnosticPdfUrl('');
    setNewClientName(veh.clientName || '');
    setNewClientPhone(veh.clientPhone || '');
    setNewServiceType('Mantenimiento preventivo completo');
    setNewFindings('');
    setNewPhotoUrls([]);
    setExtraPhotoInput('');

    const formEl = document.getElementById('vehicle-form-section');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddOrUpdateVehicle = async (e) => {
    e.preventDefault();
    if (!newPlate || !newMake || !newModel) {
      alert('Completa al menos la placa, marca y modelo.');
      return;
    }

    const cleanPlate = newPlate.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

    const payload = {
      plate: cleanPlate,
      make: newMake,
      model: newModel,
      year: newYear || '',
      vin: newVin || '',
      fuelLevel: newFuelLevel || '',
      modality: newModality,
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
      photos: newPhotoUrls,
      status: 'Completado'
    };

    if (editingId) {
      const { data, error } = await supabase
        .from('vehiculos')
        .update(payload)
        .eq('id', editingId)
        .select();

      if (error) {
        alert('Hubo un detalle actualizando en Supabase: ' + error.message);
      } else if (data && data.length > 0) {
        setVehicles(vehicles.map(v => v.id === editingId ? data[0] : v));
        alert('Registro actualizado en la nube exitosamente.');
      }
    } else {
      const newVeh = {
        ...payload,
        date: new Date().toISOString().split('T')[0]
      };

      const { data, error } = await supabase
        .from('vehiculos')
        .insert([newVeh])
        .select();

      if (error) {
        alert('Hubo un detalle guardando en Supabase: ' + error.message);
      } else if (data && data.length > 0) {
        setVehicles([data[0], ...vehicles]);
        alert('Vehículo e historial guardados en la nube exitosamente.');
      }
    }

    resetVehicleForm();
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    await supabase
      .from('citas')
      .update({ estado: newStatus })
      .eq('id', bookingId);
  };

  const renderNavbar = () => (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800 print:hidden">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          onClick={() => { setView('home'); setSelectedVehicles([]); setHasSearched(false); }} 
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
            onClick={() => { setView('client'); setSelectedVehicles([]); setHasSearched(false); }}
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
            title="Ver Código QR"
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
                onClick={handleAdminLogout}
                className="px-2.5 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors border border-slate-700"
                title="Cerrar sesión"
              >
                Salir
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
                    BZB703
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
                    Consulta tu historial técnico de visitas, cambios de aceite, repuestos y próximo mantenimiento desde tu celular.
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

  const renderClient = () => {
    const cuposDisponibles = bookingDate ? Math.max(0, MAX_CITAS_DIARIAS - citasDelDia) : MAX_CITAS_DIARIAS;

    return (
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

          {hasSearched && selectedVehicles.length === 0 && (
            <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700 text-center space-y-2">
              <p className="text-sm text-slate-300 font-medium">
                No se encontraron registros para la placa <span className="font-mono text-amber-400">{searchPlate}</span>.
              </p>
              <p className="text-xs text-slate-400">
                Verifica que no tenga guiones ni espacios, o contáctanos por WhatsApp para agregarlo.
              </p>
            </div>
          )}

          {selectedVehicles.length > 0 && (
            <div className="space-y-6 mt-6">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>
                  Mostrando <strong className="text-white">{selectedVehicles.length}</strong> {selectedVehicles.length === 1 ? 'registro' : 'visitas registradas'} para la placa <strong className="font-mono text-amber-400">{selectedVehicles[0].plate}</strong>
                </span>
                <span className="hidden sm:inline">De la más reciente a la más antigua</span>
              </div>

              {selectedVehicles.map((veh, idx) => (
                <div key={veh.id || idx} className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                          {veh.modality}
                        </span>
                        {idx === 0 && selectedVehicles.length > 1 && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            Más reciente
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <h3 className="text-2xl font-bold text-white font-mono">{veh.plate}</h3>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase">
                          {veh.status || 'Completado'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mt-0.5">
                        {veh.make} {veh.model} {veh.year ? `(${veh.year})` : ''}
                      </p>
                      {veh.vin && (
                        <p className="text-xs text-slate-500 font-mono mt-0.5">VIN: {veh.vin}</p>
                      )}
                    </div>

                    <div className="text-right space-y-1">
                      <div className="text-sm text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 inline-block">
                        Fecha: {veh.date}
                      </div>
                      {veh.fuelLevel && (
                        <div className="text-xs text-slate-400">
                          Combustible al ingreso: <strong className="text-white">{veh.fuelLevel}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {(veh.mileage || veh.nextServiceMileage || veh.nextServiceDate) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {veh.mileage && (
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                          <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Kilometraje actual</span>
                          <span className="text-base font-bold text-white font-mono">{veh.mileage}</span>
                        </div>
                      )}
                      {veh.nextServiceMileage && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <span className="block text-[11px] uppercase tracking-wider text-amber-400 font-semibold">Próximo cambio (km)</span>
                          <span className="text-base font-bold text-amber-300 font-mono">{veh.nextServiceMileage}</span>
                        </div>
                      )}
                      {veh.nextServiceDate && (
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                          <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Próxima revisión</span>
                          <span className="text-base font-bold text-white font-mono">{veh.nextServiceDate}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {(veh.oilDetails || veh.materialsList) && (
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                        Detalle Técnico de Mantenimiento
                      </h4>

                      {veh.oilDetails && (
                        <div className="text-sm text-slate-200">
                          <span className="text-slate-400 font-semibold">Aceite / Fluidos: </span>
                          {veh.oilDetails}
                        </div>
                      )}

                      {veh.materialsList && (
                        <div className="text-sm text-slate-200 space-y-1">
                          <span className="text-slate-400 font-semibold block">Materiales y repuestos utilizados:</span>
                          <p className="whitespace-pre-line bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs leading-relaxed font-mono">
                            {veh.materialsList}
                          </p>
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
                        {veh.serviceType}
                      </p>

                      <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 pt-2">
                        Hallazgos y Recomendaciones
                      </h4>
                      <p className="text-sm text-amber-100/90 leading-relaxed bg-amber-500/5 p-4 rounded-xl border border-amber-500/10">
                        {veh.findings}
                      </p>

                      {veh.diagnosticPdfUrl && (
                        <div className="pt-2">
                          <a
                            href={veh.diagnosticPdfUrl}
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

                    {veh.photos && veh.photos.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Evidencia Visual ({veh.photos.length})
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {veh.photos.map((photo, pIdx) => (
                            <a 
                              key={pIdx}
                              href={photo} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 hover:scale-105 transition-transform"
                            >
                              <img src={photo} alt={`Evidencia mecánica ${pIdx + 1}`} className="w-full h-32 object-cover" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Agendar una Nueva Cita</h2>
              <p className="text-sm text-slate-400">
                Máximo {MAX_CITAS_DIARIAS} citas diarias en total (Taller Fijo o Unidad Móvil).
              </p>
            </div>
            {bookingDate && (
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full self-start sm:self-auto border ${
                cuposDisponibles > 0
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-red-500/10 text-red-400 border-red-500/30'
              }`}>
                {cuposDisponibles > 0
                  ? `${cuposDisponibles} de ${MAX_CITAS_DIARIAS} cupos disponibles`
                  : `Día lleno (${MAX_CITAS_DIARIAS}/${MAX_CITAS_DIARIAS})`}
              </span>
            )}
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
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500 transition-colors text-sm"
                >
                  <option value="08:00">08:00 AM</option>
                  <option value="09:30">09:30 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="13:30">01:30 PM</option>
                  <option value="15:00">03:00 PM</option>
                </select>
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
              disabled={bookingLoading || (bookingDate && cuposDisponibles <= 0)}
              className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
            >
              <Phone className="w-5 h-5" />
              <span>
                {bookingLoading
                  ? 'Agendando...'
                  : bookingDate && cuposDisponibles <= 0
                  ? 'Sin cupos para esta fecha (5/5)'
                  : 'Confirmar Cita por WhatsApp'}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  };

  const renderScanner = () => (
    <div className="max-w-xl mx-auto py-12 px-4 text-center space-y-8">
      <div className="space-y-2 print:hidden">
        <h2 className="text-3xl font-bold text-white">Código QR de Taller 3L</h2>
        <p className="text-slate-400 text-sm">
          Descarga esta imagen para la unidad móvil o imprímela para entregar a tus clientes.
        </p>
      </div>

      <CodigoQR />
    </div>
  );

  const filteredAdminVehicles = vehicles.filter(v => {
    if (!adminSearch.trim()) return true;
    const q = adminSearch.trim().toLowerCase();
    return (
      (v.plate || '').toLowerCase().includes(q) ||
      (v.make || '').toLowerCase().includes(q) ||
      (v.model || '').toLowerCase().includes(q) ||
      (v.clientName || '').toLowerCase().includes(q)
    );
  });

  const renderAdmin = () => (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-12">
      {!isAdminAuth ? (
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center gap-3 text-amber-500">
            <Lock className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold text-white">Acceso Seguro</h2>
              <p className="text-xs text-slate-400">Inicia sesión con tu cuenta de administrador</p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                placeholder="tucorreo@ejemplo.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold">
                Contraseña
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>

            {errorMsg && <p className="text-red-400 text-sm text-center">{errorMsg}</p>}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold transition-colors"
            >
              {authLoading ? 'Verificando...' : 'Entrar al Panel'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6 print:hidden">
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

          <div className="space-y-6 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <span>Agenda y Solicitudes de Citas ({bookings.length})</span>
              </h3>
              <span className="text-xs text-slate-400">
                Cupo máximo: <strong className="text-amber-400">{MAX_CITAS_DIARIAS} citas/día</strong> · Calendario: {GOOGLE_CALENDAR_EMAIL}
              </span>
            </div>

            {bookings.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center text-sm text-slate-400">
                Aún no hay citas agendadas en la nube.
              </div>
            ) : (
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
                      {book.notes && <p className="border-t border-slate-900 pt-1 mt-1 text-slate-400">{book.notes}</p>}
                    </div>

                    <a
                      href={crearEnlaceGoogleCalendar(book)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Agregar a Google Calendar</span>
                    </a>

                    <div className="flex gap-2 pt-1">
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
                      <button
                        onClick={() => handleUpdateStatus(book.id, 'Cancelada')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          book.status === 'Cancelada'
                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="vehicle-form-section" className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {editingId ? `Editando registro: ${newPlate}` : 'Registrar Nuevo Servicio / Vehículo'}
                </h3>
                <p className="text-sm text-slate-400">
                  {editingId
                    ? 'Modifica los datos que necesites y dale a Guardar Cambios.'
                    : 'Los costos solo se ven aquí en tu Panel Admin. El cliente únicamente ve los datos técnicos.'}
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetVehicleForm}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold self-start sm:self-auto"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <form onSubmit={handleAddOrUpdateVehicle} className="space-y-6">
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

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Aceite, Materiales (Visibles al cliente) y Costos (Privados Admin)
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
                    Materiales / Repuestos (SIN poner precios aquí si el cliente lo va a ver)
                  </label>
                  <textarea
                    rows="3"
                    value={newMaterialsList}
                    onChange={(e) => setNewMaterialsList(e.target.value)}
                    placeholder={'Ej:\n6 cuartos aceite Petro-Canada 5W-30\n1 FPR limpieza de motor\n1 filtro IFP 990'}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      Mano de obra (Solo Admin)
                    </label>
                    <input
                      type="text"
                      value={newLaborCost}
                      onChange={(e) => setNewLaborCost(e.target.value)}
                      placeholder="Uso interno"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-emerald-400 mb-2 font-semibold">
                      Total cobrado (Solo Admin)
                    </label>
                    <input
                      type="text"
                      value={newTotalCost}
                      onChange={(e) => setNewTotalCost(e.target.value)}
                      placeholder="Uso interno"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold font-mono text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                    Nombre del cliente (Solo Admin)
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
                    Teléfono del cliente (Solo Admin)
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
                      Fotos de Evidencia (puedes seleccionar varias)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingPhoto}
                      onChange={(e) => {
                        handleUploadPhotos(e.target.files);
                        e.target.value = '';
                      }}
                      className="w-full mb-2 text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:font-semibold hover:file:bg-emerald-500 cursor-pointer"
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={extraPhotoInput}
                        onChange={(e) => setExtraPhotoInput(e.target.value)}
                        placeholder={uploadingPhoto ? 'Subiendo foto(s)...' : 'O pega una URL extra y agrégala'}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddManualPhotoUrl}
                        className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold"
                      >
                        Agregar
                      </button>
                    </div>

                    {newPhotoUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        {newPhotoUrls.map((url, idx) => (
                          <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                            <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-20 object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemovePhotoAt(idx)}
                              className="absolute top-1 right-1 p-1 rounded-md bg-red-600/90 text-white hover:bg-red-500"
                              title="Quitar foto"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2 font-semibold">
                      PDF de diagnóstico (opcional)
                    </label>
                    <input
                      type="file"
                      accept="application/pdf"
                      disabled={uploadingPdf}
                      onChange={(e) => {
                        handleUploadPdf(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                      className="w-full mb-2 text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500 file:text-slate-950 file:font-semibold hover:file:bg-amber-400 cursor-pointer"
                    />
                    <input
                      type="url"
                      value={newDiagnosticPdfUrl}
                      onChange={(e) => setNewDiagnosticPdfUrl(e.target.value)}
                      placeholder={uploadingPdf ? 'Subiendo PDF...' : 'La URL se llena sola al subir el PDF'}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploadingPhoto || uploadingPdf}
                className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg disabled:opacity-60 ${
                  editingId
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/10'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/10'
                }`}
              >
                {uploadingPhoto || uploadingPdf
                  ? 'Subiendo archivo...'
                  : editingId
                  ? 'Guardar Cambios en la Nube'
                  : 'Guardar Registro y Vincular a QR'}
              </button>
            </form>
          </div>

          {/* Lista de Vehículos Registrados con Ver PDF/Imagen, Nuevo Servicio y Editar */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">Vehículos y Servicios Registrados</h3>
                <p className="text-sm text-slate-400">
                  {vehicles.length} {vehicles.length === 1 ? 'registro' : 'registros'} en total
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder="Filtrar por placa o cliente..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAdminVehicles.map(veh => (
                <div key={veh.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-amber-400 text-base">{veh.plate}</span>
                      <span className="text-[11px] font-mono text-slate-500">{veh.date}</span>
                    </div>
                    <p className="text-sm text-white font-medium">
                      {veh.make} {veh.model} {veh.year ? `(${veh.year})` : ''}
                    </p>
                    {veh.clientName && (
                      <p className="text-xs text-slate-400">Cliente: {veh.clientName}</p>
                    )}
                    {veh.mileage && (
                      <p className="text-xs text-slate-400 font-mono">KM: {veh.mileage}</p>
                    )}
                    {veh.totalCost && (
                      <p className="text-xs text-emerald-400 font-mono font-semibold">Total: {veh.totalCost}</p>
                    )}

                    {(veh.diagnosticPdfUrl || (veh.photos && veh.photos.length > 0)) ? (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {veh.diagnosticPdfUrl && (
                          <a
                            href={veh.diagnosticPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[11px] font-semibold transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Ver PDF</span>
                          </a>
                        )}
                        {veh.photos && veh.photos.length > 0 && (
                          <a
                            href={veh.photos[0]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold transition-colors"
                          >
                            <Image className="w-3 h-3" />
                            <span>Ver {veh.photos.length > 1 ? `${veh.photos.length} fotos` : 'imagen'}</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 pt-1">Sin PDF ni imagen cargada</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartNewServiceForVehicle(veh)}
                      className="flex-1 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 text-amber-400 border border-amber-500/30 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nuevo servicio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(veh)}
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tarjeta de Código QR lista para imprimir desde el Panel Admin */}
          <div className="pt-4">
            <CodigoQR />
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

      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-500 bg-slate-950 print:hidden">
        <p>© {new Date().getFullYear()} {settings.workshopName}. Todos los derechos reservados.</p>
        <p className="mt-1">Plataforma digital integrada para control técnico y agendamiento.</p>
      </footer>
    </div>
  );
}
