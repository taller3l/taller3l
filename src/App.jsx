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
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [modality, setModality] = useState('Taller Fijo');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [address, setAddress] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');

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
      const cleanPlate = plateParam.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      setSearchPlate(cleanPlate);
      const matches = vehicles.filter(v => (v.plate || '').toUpperCase() === cleanPlate);
      setSelectedVehicles(matches);
      setHasSearched(true);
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
    setHasSearched(true);

    const { data, error } = await supabase
      .from('vehiculos')
      .select('*')
      .eq('plate', cleanPlate)
      .order('id', { ascending: false });

    if (!error && data && data.length > 0) {
      setSelectedVehicles(data);
      return;
    }

    const matches = vehicles.filter(v => (v.plate || '').toUpperCase() === cleanPlate);
    setSelectedVehicles(matches);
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
    setNewPhotoUrl('');
  };

  const handleStartEdit = (veh) => {
    setEditingId(veh.id);
    setNewPlate(veh.plate || '');
