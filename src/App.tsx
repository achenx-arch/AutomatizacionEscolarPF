/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  FileText, 
  FileCheck, 
  Bell, 
  GraduationCap, 
  MapPin, 
  Save, 
  RotateCcw, 
  Filter, 
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  Calendar,
  User,
  Users,
  Phone
} from 'lucide-react';
import { motion } from 'motion/react';
import * as XLSX from 'xlsx';

const fieldLabels: { [key: string]: string } = {
  numeroRegistro: 'No. Registro',
  med: 'MED',
  codigoPersonal: 'Cód. Personal',
  apellidos: 'Apellidos',
  nombres: 'Nombres',
  grado: 'Grado',
  seccion: 'Sección',
  fechaNacimiento: 'F. Nacimiento',
  cui: 'CUI',
  taller: 'Taller',
  centroEducativo: 'Centro',
  lugar: 'Lugar',
  categoriaDireccion: 'Categoría Dir.',
  residencia: 'Residencia',
  municipio: 'Municipio',
  departamento: 'Departamento',
  direccionGeneral: 'Dir. General',
  telefonoContacto: 'Teléfono',
  nombrePadre: 'Nombre Padre',
  dpiPadre: 'DPI Padre',
  nombreMadre: 'Nombre Madre',
  dpiMadre: 'DPI Madre',
  religion: 'Religión',
  grupoInduccion: 'G. Inducción',
  fechaFinInduccion: 'F. Fin Inducción',
  grupo: 'Grupo',
  activo: 'Estado',
  fechaRegistro: 'F. Registro'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('registro');
  
  // Registration Form State
  const [registrationData, setRegistrationData] = useState({
    numeroRegistro: '',
    med: '',
    codigoPersonal: '',
    apellidos: '',
    nombres: '',
    grado: '1o. Básico',
    seccion: '1',
    fechaNacimiento: '',
    cui: '',
    taller: '',
    centroEducativo: 'Carchá',
    lugar: 'San Pedro Carchá',
    categoriaDireccion: 'Barrio',
    residencia: '',
    municipio: 'San Pedro Carchá',
    departamento: 'Alta Verapaz',
    direccionGeneral: '',
    telefonoContacto: '',
    nombrePadre: '',
    dpiPadre: '',
    nombreMadre: '',
    dpiMadre: '',
    religion: 'Católica',
    grupoInduccion: '1',
    fechaFinInduccion: '',
    grupo: 'A',
    activo: true,
    fechaRegistro: new Date().toISOString()
  });

  const [students, setStudents] = useState<any[]>([]);
  const [age, setAge] = useState('');

  // Listado Filtering State
  const [listFilters, setListFilters] = useState({
    centro: 'Todos',
    grado: 'Todos',
    seccion: 'Todas',
    grupo: 'Todos',
    search: '',
    status: 'Activos',
    edadMin: '',
    edadMax: ''
  });

  // State for Grades Management
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [newCourse, setNewCourse] = useState('');
  
  const filteredStudents = searchQuery.trim() === '' 
    ? [] 
    : students.filter(s => 
        `${s.nombres} ${s.apellidos}`.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (s.cui && s.cui.includes(searchQuery)) ||
        (s.numeroRegistro && s.numeroRegistro.includes(searchQuery))
      );

  const handleSelectStudent = (student: any) => {
    setSelectedStudent(student);
    setSearchQuery('');
  };

  const handleAddCourse = () => {
    if (newCourse.trim() && selectedStudent) {
      const newCourseObj = { id: Date.now(), name: newCourse, grade: 0 };
      const updatedStudent = {
        ...selectedStudent,
        courses: [...(selectedStudent.courses || []), newCourseObj]
      };
      setSelectedStudent(updatedStudent);
      setStudents(prev => prev.map(s => s.id === selectedStudent.id ? updatedStudent : s));
      setNewCourse('');
    }
  };

  const handleGradeChange = (id: number, value: string) => {
    if (!selectedStudent) return;
    const grade = Math.min(100, Math.max(0, parseInt(value) || 0));
    const updatedCourses = (selectedStudent.courses || []).map((c: any) => 
      c.id === id ? { ...c, grade } : c
    );
    const updatedStudent = { ...selectedStudent, courses: updatedCourses };
    setSelectedStudent(updatedStudent);
    setStudents(prev => prev.map(s => s.id === selectedStudent.id ? updatedStudent : s));
  };

  const average = selectedStudent?.courses?.length > 0 
    ? (selectedStudent.courses.reduce((acc: number, curr: any) => acc + curr.grade, 0) / selectedStudent.courses.length).toFixed(2) 
    : '0.00';

  const handleRegistrationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRegistrationData(prev => ({ ...prev, [name]: value }));
  };

  const handleResetForm = () => {
    setRegistrationData({
      nombres: '',
      apellidos: '',
      codigoPersonal: '',
      med: '',
      cui: '',
      fechaNacimiento: '',
      grado: '1o. Básico',
      seccion: '1',
      grupo: 'A',
      taller: '',
      centroEducativo: 'Carchá',
      municipio: '',
      categoriaDireccion: 'Urbana',
      residencia: '',
      nombrePadre: '',
      nombreMadre: '',
      dpiPadre: '',
      dpiMadre: '',
      telefonoContacto: ''
    });
  };

  const handleSaveStudent = () => {
    if (!registrationData.nombres || !registrationData.apellidos || !registrationData.grado) {
      alert('Por favor complete los campos obligatorios (Nombres, Apellidos, Grado)');
      return;
    }
    setStudents(prev => [...prev, { ...registrationData, id: Date.now(), courses: [] }]);
    handleResetForm();
    alert('Alumno registrado exitosamente');
  };

  useEffect(() => {
    if (registrationData.fechaNacimiento) {
      const birth = new Date(registrationData.fechaNacimiento);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        calculatedAge--;
      }
      setAge(calculatedAge >= 0 ? `${calculatedAge} años` : 'Fecha inválida');
    } else {
      setAge('');
    }
  }, [registrationData.fechaNacimiento]);

  useEffect(() => {
    // Add some mock students for the report
    const mockData = [];
    const sedes = ['Carchá', 'Raxruhá', 'Chamelco'];
    const secciones = ['1', '2', '3'];
    const grupos = ['A', 'B'];
    const grados = ['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'];
    
    for(let i=0; i<3915; i++) {
      const birthDate = new Date();
      birthDate.setFullYear(birthDate.getFullYear() - (Math.floor(Math.random() * 10) + 12)); // 12-22 years old
      
      const regDate = new Date();
      regDate.setDate(regDate.getDate() - Math.floor(Math.random() * 180)); // Last 6 months

      mockData.push({
        id: i,
        numeroRegistro: `REG-${Math.floor(Math.random() * 1000)}`,
        med: `MED-${Math.floor(Math.random() * 10000)}`,
        codigoPersonal: `COD-${Math.floor(Math.random() * 10000)}`,
        nombres: `Alumno ${i}`,
        apellidos: `Apellido ${i}`,
        grado: grados[Math.floor(Math.random() * grados.length)],
        centroEducativo: sedes[Math.floor(Math.random() * sedes.length)],
        seccion: secciones[Math.floor(Math.random() * secciones.length)],
        grupo: grupos[Math.floor(Math.random() * grupos.length)],
        fechaNacimiento: birthDate.toISOString().split('T')[0],
        cui: Math.floor(Math.random() * 1000000000000).toString(),
        activo: Math.random() > 0.05, // 5% retired
        fechaRegistro: regDate.toISOString(),
        religion: 'Católica',
        municipio: 'San Pedro Carchá',
        departamento: 'Alta Verapaz',
        direccionGeneral: 'Barrio Centro, San Pedro Carchá, Alta Verapaz',
        courses: []
      });
    }
    setStudents(mockData);
  }, []);

  const stats = React.useMemo(() => {
    const activeStudents = students.filter(s => s.activo);
    const retiredStudents = students.filter(s => !s.activo);

    const grados = ['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'];
    const sedes = ['Carchá', 'Raxruhá', 'Chamelco'];
    const secciones = ['1', '2', '3'];
    const grupos = ['A', 'B'];

    const data: any = {
      matrix: {},
      totals: {
        active: activeStudents.length,
        retired: retiredStudents.length,
        byPeriod: {
          week: 0,
          month: 0,
          quarter: 0
        }
      }
    };

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());

    activeStudents.forEach(s => {
      const regDate = new Date(s.fechaRegistro);
      if (regDate >= oneWeekAgo) data.totals.byPeriod.week++;
      if (regDate >= oneMonthAgo) data.totals.byPeriod.month++;
      if (regDate >= threeMonthsAgo) data.totals.byPeriod.quarter++;
    });

    grados.forEach(grado => {
      data.matrix[grado] = {};
      sedes.forEach(sede => {
        data.matrix[grado][sede] = {};
        secciones.forEach(seccion => {
          data.matrix[grado][sede][seccion] = {};
          grupos.forEach(grupo => {
            data.matrix[grado][sede][seccion][grupo] = activeStudents.filter(s => 
              s.grado === grado && 
              s.centroEducativo === sede && 
              s.seccion === seccion && 
              s.grupo === grupo
            ).length;
          });
        });
      });
    });
    return data;
  }, [students]);

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      const importedStudents = data.map((row: any, idx) => {
        const nombres = row['Nombres'] || row['NOMBRES'] || row['Nombre'] || row['nombres'] || `Alumno Importado ${idx}`;
        const apellidos = row['Apellidos'] || row['APELLIDOS'] || row['Apellido'] || row['apellidos'] || '';
        const grado = row['Grado'] || row['GRADO'] || row['grado'] || '1o. Básico';
        const seccion = row['Seccion'] || row['SECCION'] || row['Sección'] || row['seccion'] || '1';
        const grupo = row['Grupo'] || row['GRUPO'] || row['grupo'] || 'A';
        const cui = row['CUI'] || row['cui'] || '';
        const codigoPersonal = row['Codigo Personal'] || row['codigo personal'] || row['CodigoPersonal'] || row['codigoPersonal'] || '';
        const centroEducativo = row['Centro Educativo'] || row['Centro'] || row['CENTRO EDUCATIVO'] || row['centro educativo'] || row['CentroEducativo'] || 'Carchá';
        
        return {
          id: Date.now() + idx,
          nombres,
          apellidos,
          grado,
          seccion,
          grupo,
          cui: cui.toString(),
          codigoPersonal: codigoPersonal.toString(),
          centroEducativo,
          numeroRegistro: row['Numero Registro'] || row['Registro'] || '',
          med: row['MED'] || row['med'] || '',
          fechaNacimiento: row['Fecha Nacimiento'] || row['Nacimiento'] || new Date().toISOString().split('T')[0],
          taller: row['Taller'] || row['taller'] || '',
          lugar: row['Lugar'] || row['lugar'] || '',
          categoriaDireccion: row['Categoria Direccion'] || row['Direccion'] || 'Urbana',
          residencia: row['Residencia'] || row['residencia'] || '',
          municipio: row['Municipio'] || 'San Pedro Carchá',
          departamento: row['Departamento'] || 'Alta Verapaz',
          direccionGeneral: row['Direccion General'] || '',
          telefonoContacto: row['Telefono Contacto'] || row['Telefono'] || '',
          nombrePadre: row['Nombre Padre'] || row['Padre'] || '',
          dpiPadre: row['DPI Padre'] || '',
          nombreMadre: row['Nombre Madre'] || row['Madre'] || '',
          dpiMadre: row['DPI Madre'] || '',
          religion: row['Religion'] || 'Católica',
          grupoInduccion: row['Grupo Induccion'] || '1',
          fechaFinInduccion: row['Fecha Fin Induccion'] || '',
          activo: row['Activo'] !== undefined ? Boolean(row['Activo']) : true,
          fechaRegistro: new Date().toISOString(),
          courses: []
        };
      });

      setStudents(prev => [...prev, ...importedStudents]);
      alert(`Se han importado ${importedStudents.length} alumnos correctamente.`);
      if (e.target) e.target.value = '';
    };
    reader.readAsBinaryString(file);
  };

  const handleExportListado = () => {
    const filtered = students.filter(s => {
      const matchCentro = listFilters.centro === 'Todos' || s.centroEducativo === listFilters.centro;
      const matchGrado = listFilters.grado === 'Todos' || s.grado === listFilters.grado;
      const matchSeccion = listFilters.seccion === 'Todas' || s.seccion === listFilters.seccion;
      const matchStatus = listFilters.status === 'Todos' || 
                         (listFilters.status === 'Activos' && s.activo) || 
                         (listFilters.status === 'Retirados' && !s.activo);
      
      const birthDate = new Date(s.fechaNacimiento);
      const today = new Date();
      let sAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) sAge--;
      
      const matchEdadMin = listFilters.edadMin === '' || sAge >= parseInt(listFilters.edadMin);
      const matchEdadMax = listFilters.edadMax === '' || sAge <= parseInt(listFilters.edadMax);

      const matchSearch = s.nombres.toLowerCase().includes(listFilters.search.toLowerCase()) || 
                         s.apellidos.toLowerCase().includes(listFilters.search.toLowerCase()) ||
                         (s.cui && s.cui.includes(listFilters.search)) ||
                         (s.numeroRegistro && s.numeroRegistro.includes(listFilters.search));
      
      return matchCentro && matchGrado && matchSeccion && matchStatus && matchEdadMin && matchEdadMax && matchSearch;
    });

    if (filtered.length === 0) {
      alert("No hay alumnos que coincidan con los filtros seleccionados.");
      return;
    }

    const headers = Object.keys(registrationData).map(key => fieldLabels[key] || key).join(',');
    const rows = filtered.map(s => {
      return Object.keys(registrationData).map(key => {
        const val = s[key] || '';
        return `"${val.toString().replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csvContent = "\uFEFF" + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `listado_alumnos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-brand-light">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-blue text-white flex flex-col shadow-xl z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-orange rounded-lg flex items-center justify-center shadow-lg">
            <GraduationCap className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">Academia Plus</span>
        </div>

        <nav className="flex-1 px-4 mt-4 space-y-2">
          <SidebarLink 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
          />
          <SidebarLink 
            icon={<UserPlus size={20} />} 
            label="Registro de Alumnos" 
            active={activeTab === 'registro'} 
            onClick={() => setActiveTab('registro')}
          />
          <SidebarLink 
            icon={<FileText size={20} />} 
            label="Gestión de Notas" 
            active={activeTab === 'notas'} 
            onClick={() => setActiveTab('notas')}
          />
          <SidebarLink 
            icon={<FileCheck size={20} />} 
            label="Reportes Oficiales" 
            active={activeTab === 'reportes'} 
            onClick={() => setActiveTab('reportes')}
          />
          <SidebarLink 
            icon={<Users size={20} />} 
            label="Listado General" 
            active={activeTab === 'listado'} 
            onClick={() => setActiveTab('listado')}
          />
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="text-xs text-white/50 mb-2 uppercase tracking-widest font-bold">Proyecto Sistemas I</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-sm">Sistema Activo</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-700">
            {activeTab === 'dashboard' ? 'Resumen General' : 
             activeTab === 'registro' ? 'Registro y Reporte Unificado' : 
             'Gestión de Calificaciones'}
          </h1>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-brand-blue relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium leading-none">Admin Usuario</p>
                <p className="text-xs text-slate-500">Administrador Central</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-blue/10 flex items-center justify-center text-brand-blue font-bold border border-brand-blue/20">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Dashboard Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Resumen General</h2>
                  <p className="text-sm text-slate-500">Métricas y estadísticas consolidadas del sistema</p>
                </div>
                <div className="flex gap-4">
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Buscar alumnos..." 
                      className="pl-10 pr-4 py-2 rounded-lg border-slate-200 text-sm focus:ring-brand-orange focus:border-brand-orange w-64"
                    />
                    <Filter className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  </div>
                  <button className="bg-brand-orange text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm hover:bg-orange-600 transition-all flex items-center gap-2">
                    <FileSpreadsheet size={18} />
                    Exportar a Excel
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  icon={<UserPlus className="text-blue-600" />} 
                  label="Alumnos Activos" 
                  value={stats.totals.active.toLocaleString()} 
                  trend={`+${stats.totals.byPeriod.week} esta sem.`} 
                  trendUp={true} 
                />
                <StatCard 
                  icon={<RotateCcw className="text-red-600" />} 
                  label="Alumnos Retirados" 
                  value={stats.totals.retired.toLocaleString()} 
                  trend="Histórico" 
                  trendUp={false} 
                />
                <StatCard 
                  icon={<Calendar className="text-indigo-600" />} 
                  label="Nuevos (Mes)" 
                  value={stats.totals.byPeriod.month.toLocaleString()} 
                  trend="Últimos 30 días" 
                />
                <StatCard 
                  icon={<MapPin className="text-amber-600" />} 
                  label="Centros Operativos" 
                  value="3" 
                  trend="Carchá, Raxruhá, Chamelco" 
                />
              </div>

              {/* Global Filters */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
              >
                <div className="flex items-center gap-2 mb-4 text-slate-700">
                  <Filter size={18} className="text-brand-orange" />
                  <h3 className="font-bold uppercase text-xs tracking-wider">Filtros de Búsqueda Global</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Rango de Edad (Min/Max)</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Min" className="w-full rounded border-slate-200 text-sm p-2" />
                      <input type="text" placeholder="Max" className="w-full rounded border-slate-200 text-sm p-2" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Centro Educativo</label>
                    <select className="w-full rounded border-slate-200 text-sm p-2">
                      <option>Todos los centros</option>
                      <option>Sede Carchá</option>
                      <option>Sede Raxruhá</option>
                      <option>Sede Chamelco</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Período Académico</label>
                    <select className="w-full rounded border-slate-200 text-sm p-2">
                      <option>Ciclo Escolar 2024</option>
                      <option>Ciclo Escolar 2023</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button className="w-full bg-brand-blue text-white py-2 rounded-lg font-bold text-sm shadow-md hover:bg-blue-900 transition-all">
                      Aplicar Filtros
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Main Matrix Section */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="flex border-b border-slate-100">
                  <button className="px-6 py-4 text-xs font-bold text-brand-orange border-b-2 border-brand-orange">Matriz Estadística</button>
                  <button className="px-6 py-4 text-xs font-bold text-slate-400 hover:text-slate-600">Comparativa de Grados</button>
                  <button className="px-6 py-4 text-xs font-bold text-slate-400 hover:text-slate-600">Desempeño por Docente</button>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800">Consolidado por Grado y Centro</h3>
                    <div className="flex gap-4 text-[10px] font-bold text-slate-400">
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Carchá</span>
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Raxruhá</span>
                      <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Chamelco</span>
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold">
                        <th className="text-left px-4 py-3">Grado y Sección</th>
                        <th className="text-center px-4 py-3">San Pedro Carchá</th>
                        <th className="text-center px-4 py-3">Raxruhá</th>
                        <th className="text-center px-4 py-3">San Juan Chamelco</th>
                        <th className="text-center px-4 py-3">Total Alumnos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].map(grado => (
                        <DashboardTableRow 
                          key={grado}
                          label={grado} 
                          v1={(stats.matrix[grado]?.['Carchá']?.['A'] || 0) + (stats.matrix[grado]?.['Carchá']?.['B'] || 0)} 
                          v2={(stats.matrix[grado]?.['Raxruhá']?.['A'] || 0) + (stats.matrix[grado]?.['Raxruhá']?.['B'] || 0)} 
                          v3={(stats.matrix[grado]?.['Chamelco']?.['A'] || 0) + (stats.matrix[grado]?.['Chamelco']?.['B'] || 0)} 
                        />
                      ))}
                      <tr className="bg-slate-50 font-black text-slate-700">
                        <td className="px-4 py-4 uppercase">Total Consolidado</td>
                        <td className="text-center px-4 py-4">
                          {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].reduce((acc, grado) => acc + (stats.matrix[grado]?.['Carchá']?.['A'] || 0) + (stats.matrix[grado]?.['Carchá']?.['B'] || 0), 0)}
                        </td>
                        <td className="text-center px-4 py-4">
                          {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].reduce((acc, grado) => acc + (stats.matrix[grado]?.['Raxruhá']?.['A'] || 0) + (stats.matrix[grado]?.['Raxruhá']?.['B'] || 0), 0)}
                        </td>
                        <td className="text-center px-4 py-4">
                          {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].reduce((acc, grado) => acc + (stats.matrix[grado]?.['Chamelco']?.['A'] || 0) + (stats.matrix[grado]?.['Chamelco']?.['B'] || 0), 0)}
                        </td>
                        <td className="text-center px-4 py-4 text-brand-orange text-lg">{stats.totals.active}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bottom Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Calendar className="text-brand-orange" size={20} />
                    <h3 className="font-bold text-slate-800">Próximos Eventos Académicos</h3>
                  </div>
                  <div className="space-y-4">
                    <EventItem date="OCT 15" title="Cierre de Notas - III Bimestre" desc="Fecha límite para ingreso de calificaciones parciales." />
                    <EventItem date="OCT 22" title="Escuela de Padres - Sede Chamelco" desc="Reunión obligatoria para primer ingreso." />
                  </div>
                </div>
                <div className="bg-brand-orange rounded-xl shadow-lg p-8 text-white flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">Ayuda y Soporte</h3>
                    <p className="text-sm text-white/80">¿Necesitas ayuda con el reporte oficial MINEDUC? Contacta a soporte técnico.</p>
                  </div>
                  <button className="w-full bg-white text-brand-orange py-3 rounded-lg font-bold shadow-md hover:bg-slate-50 transition-all mt-6">
                    Contactar Soporte
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'registro' && (
            <div className="max-w-4xl mx-auto py-8">
              <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-brand-blue mb-2">Registro de Nuevo Alumno</h1>
                <p className="text-slate-500 text-sm">Complete todos los campos para dar de alta al estudiante en el sistema.</p>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden"
              >
                <div className="p-8 space-y-12">
                  {/* Section 1: INFORMACIÓN DEL ESTUDIANTE */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 text-brand-blue border-b border-slate-50 pb-4">
                      <User size={22} className="text-brand-blue" />
                      <h2 className="font-bold text-lg tracking-tight uppercase">1. INFORMACIÓN DEL ESTUDIANTE</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Número de Registro (Interno)</label>
                        <input 
                          name="numeroRegistro"
                          placeholder="REG-000"
                          value={registrationData.numeroRegistro}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">MED (Ministerio de Educación)</label>
                        <input 
                          name="med"
                          value={registrationData.med}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Nombres</label>
                        <input 
                          name="nombres"
                          value={registrationData.nombres}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Apellidos</label>
                        <input 
                          name="apellidos"
                          value={registrationData.apellidos}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Código Personal</label>
                        <input 
                          name="codigoPersonal"
                          placeholder="ID-0000"
                          value={registrationData.codigoPersonal}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">CUI (Código Único de Identificación)</label>
                        <input 
                          name="cui"
                          value={registrationData.cui}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Religión</label>
                        <select 
                          name="religion"
                          value={registrationData.religion}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>Católica</option>
                          <option>Evangélica</option>
                          <option>Mormón</option>
                          <option>Testigo de Jehová</option>
                          <option>Ninguna</option>
                          <option>Otra</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Fecha de Nacimiento</label>
                        <input 
                          type="date"
                          name="fechaNacimiento"
                          value={registrationData.fechaNacimiento}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Edad</label>
                        <input 
                          type="text"
                          value={age}
                          readOnly
                          className="w-full rounded border-slate-200 p-2.5 text-sm bg-slate-50 text-slate-500 cursor-not-allowed" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Grado</label>
                        <select 
                          name="grado"
                          value={registrationData.grado}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>1o. Básico</option>
                          <option>2do. Básico</option>
                          <option>3ro. Básico</option>
                          <option>4to. Bachillerato</option>
                          <option>5to. Bachillerato</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Sección</label>
                        <select 
                          name="seccion"
                          value={registrationData.seccion}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>1</option>
                          <option>2</option>
                          <option>3</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Grupo</label>
                        <select 
                          name="grupo"
                          value={registrationData.grupo}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>A</option>
                          <option>B</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Taller</label>
                        <input 
                          name="taller"
                          value={registrationData.taller}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>
                  </section>

                  {/* Section 2: UBICACIÓN Y DOMICILIO */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 text-brand-blue border-b border-slate-50 pb-4">
                      <MapPin size={22} className="text-brand-blue" />
                      <h2 className="font-bold text-lg tracking-tight uppercase">2. UBICACIÓN Y DOMICILIO</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Sede / Centro Educativo</label>
                        <select 
                          name="centroEducativo"
                          value={registrationData.centroEducativo}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>Carchá</option>
                          <option>Raxruhá</option>
                          <option>Chamelco</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Lugar (Municipio de la Sede)</label>
                        <input 
                          name="lugar"
                          value={registrationData.lugar}
                          readOnly
                          className="w-full rounded border-slate-200 p-2.5 text-sm bg-slate-50 text-slate-500 cursor-not-allowed" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Categoría de Dirección</label>
                        <select 
                          name="categoriaDireccion"
                          value={registrationData.categoriaDireccion}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option>Barrio</option>
                          <option>Aldea</option>
                          <option>Caserío</option>
                          <option>Comunidad</option>
                          <option>Residencial</option>
                          <option>Zona</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Nombre de Residencia / Aldea</label>
                        <input 
                          name="residencia"
                          value={registrationData.residencia}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Municipio</label>
                        <input 
                          name="municipio"
                          value={registrationData.municipio}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Departamento</label>
                        <input 
                          name="departamento"
                          value={registrationData.departamento}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Dirección General (Automática)</label>
                        <input 
                          name="direccionGeneral"
                          value={registrationData.direccionGeneral}
                          readOnly
                          className="w-full rounded border-slate-200 p-2.5 text-sm bg-slate-50 text-slate-500 italic" 
                        />
                      </div>
                    </div>
                  </section>

                  {/* Section 3: INFORMACIÓN DE PADRES / ENCARGADOS */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 text-brand-blue border-b border-slate-50 pb-4">
                      <Users size={22} className="text-brand-blue" />
                      <h2 className="font-bold text-lg tracking-tight uppercase">3. INFORMACIÓN DE PADRES / ENCARGADOS</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Nombre Completo del Padre</label>
                        <input 
                          name="nombrePadre"
                          value={registrationData.nombrePadre}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">DPI del Padre</label>
                        <input 
                          name="dpiPadre"
                          value={registrationData.dpiPadre}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Nombre Completo de la Madre</label>
                        <input 
                          name="nombreMadre"
                          value={registrationData.nombreMadre}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">DPI de la Madre</label>
                        <input 
                          name="dpiMadre"
                          value={registrationData.dpiMadre}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Número Celular de Contacto</label>
                        <input 
                          name="telefonoContacto"
                          placeholder="5555-5555"
                          value={registrationData.telefonoContacto}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                    </div>
                  </section>

                  {/* Section 4: INDUCCIÓN Y ESTADO */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 text-brand-blue border-b border-slate-50 pb-4">
                      <Bell size={22} className="text-brand-blue" />
                      <h2 className="font-bold text-lg tracking-tight uppercase">4. INDUCCIÓN Y ESTADO</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Grupo de Inducción (3 Semanas)</label>
                        <select 
                          name="grupoInduccion"
                          value={registrationData.grupoInduccion}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          {[1,2,3,4,5,6,7,8,9,10].map(n => (
                            <option key={n} value={n.toString()}>Grupo {n}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Fecha Fin de Inducción</label>
                        <input 
                          type="date"
                          name="fechaFinInduccion"
                          value={registrationData.fechaFinInduccion}
                          onChange={handleRegistrationChange}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Estado del Alumno</label>
                        <select 
                          name="activo"
                          value={registrationData.activo ? 'true' : 'false'}
                          onChange={(e) => setRegistrationData(prev => ({ ...prev, activo: e.target.value === 'true' }))}
                          className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue focus:border-brand-blue"
                        >
                          <option value="true">Activo</option>
                          <option value="false">Retirado</option>
                        </select>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Form Footer */}
                <div className="bg-slate-50 p-8 flex items-center justify-end gap-8">
                  <button 
                    onClick={handleResetForm}
                    className="text-slate-500 font-medium hover:text-slate-700 transition-colors text-sm"
                  >
                    Limpiar Formulario
                  </button>
                  <button 
                    onClick={handleSaveStudent}
                    className="bg-brand-blue text-white px-10 py-3 rounded-lg font-bold shadow-lg hover:bg-blue-800 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Registrar Alumno
                  </button>
                </div>
              </motion.div>

              <footer className="mt-12 text-center text-slate-400 text-xs">
                <p>© 2023 Sistema de Gestión Administrativa Escolar. Todos los derechos reservados.</p>
              </footer>
            </div>
          )}
          {activeTab === 'notas' && (
            <div className="space-y-8">
              {/* Search and Add Course Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Search Student */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
                >
                  <div className="flex items-center gap-2 mb-4 text-brand-blue">
                    <Filter size={18} />
                    <h2 className="font-bold uppercase tracking-wide">Buscar Alumno</h2>
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Nombre o Código del alumno..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border-slate-300 text-sm focus:ring-brand-orange focus:border-brand-orange transition-all"
                    />
                    <Filter className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  </div>
                  
                  {/* Search Results Dropdown */}
                  {filteredStudents.length > 0 && (
                    <div className="mt-2 bg-white border border-slate-200 rounded-lg shadow-xl max-h-48 overflow-y-auto z-30">
                      {filteredStudents.map(student => (
                        <button
                          key={student.id}
                          onClick={() => handleSelectStudent(student)}
                          className="w-full text-left px-4 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors"
                        >
                          <p className="text-sm font-bold text-brand-blue">{student.nombres} {student.apellidos}</p>
                          <p className="text-[10px] text-slate-500 uppercase">{student.numeroRegistro} | {student.cui}</p>
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedStudent && (
                    <div className="mt-4 p-3 bg-brand-blue/5 rounded-lg border border-brand-blue/10">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-1">Alumno Seleccionado:</p>
                      <p className="text-sm font-bold text-brand-blue">{selectedStudent.nombres} {selectedStudent.apellidos}</p>
                      <p className="text-[10px] text-slate-500">{selectedStudent.numeroRegistro}</p>
                    </div>
                  )}
                </motion.div>

                {/* Add Course Form */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6"
                >
                  <div className="flex items-center gap-2 mb-4 text-brand-orange">
                    <UserPlus size={18} />
                    <h2 className="font-bold uppercase tracking-wide">Agregar Nuevo Curso</h2>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <input 
                        type="text" 
                        placeholder="Nombre del curso (ej. Física Fundamental)"
                        value={newCourse}
                        onChange={(e) => setNewCourse(e.target.value)}
                        disabled={!selectedStudent}
                        className="w-full px-4 py-2 rounded-lg border-slate-300 text-sm focus:ring-brand-orange focus:border-brand-orange transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <button 
                      onClick={handleAddCourse}
                      disabled={!selectedStudent || !newCourse.trim()}
                      className="bg-brand-orange text-white px-6 py-2 rounded-lg font-bold text-sm shadow-sm hover:bg-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Añadir Curso
                    </button>
                  </div>
                  {!selectedStudent && (
                    <p className="text-[10px] text-slate-400 mt-2 italic">* Seleccione un alumno primero para agregar cursos</p>
                  )}
                </motion.div>
              </div>

              {/* Grades Entry Table */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2 uppercase tracking-tight">
                    <FileText className="text-brand-blue" size={20} />
                    Ingreso de Calificaciones
                  </h2>
                  {selectedStudent && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 uppercase">Alumno:</span>
                      <span className="text-sm font-bold text-brand-blue">{selectedStudent.nombres} {selectedStudent.apellidos}</span>
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  {!selectedStudent ? (
                    <div className="py-12 text-center">
                      <FileText size={48} className="mx-auto text-slate-200 mb-4" />
                      <p className="text-slate-400 font-medium">No se ha seleccionado ningún alumno</p>
                      <p className="text-xs text-slate-400 mt-1">Utilice el buscador para localizar un estudiante</p>
                    </div>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
                          <th className="px-4 py-3 text-left">Curso</th>
                          <th className="px-4 py-3 text-center w-32">Nota (0-100)</th>
                          <th className="px-4 py-3 text-center w-48">Estado</th>
                          <th className="px-4 py-3 text-center w-24">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedStudent.courses.map((course: any) => (
                          <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-4 font-medium text-slate-700">{course.name}</td>
                            <td className="px-4 py-4">
                              <input 
                                type="number" 
                                value={course.grade}
                                onChange={(e) => handleGradeChange(course.id, e.target.value)}
                                className="w-20 mx-auto block text-center rounded-lg border-slate-300 text-sm focus:ring-brand-orange focus:border-brand-orange transition-all"
                              />
                            </td>
                            <td className="px-4 py-4 text-center">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                                course.grade >= 60 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {course.grade >= 60 ? 'Aprobado' : 'Reprobado'}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-center">
                              <button 
                                onClick={() => {
                                  const updatedCourses = selectedStudent.courses.filter((c: any) => c.id !== course.id);
                                  const updatedStudent = { ...selectedStudent, courses: updatedCourses };
                                  setSelectedStudent(updatedStudent);
                                  setStudents(prev => prev.map(s => s.id === selectedStudent.id ? updatedStudent : s));
                                }}
                                className="text-red-400 hover:text-red-600 transition-colors"
                              >
                                <RotateCcw size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Summary Footer */}
                {selectedStudent && (
                  <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
                        <p className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">Cursos Registrados</p>
                        <p className="text-xl font-bold text-brand-blue leading-none">{selectedStudent.courses.length}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-1">Promedio General del Alumno</p>
                      <div className="flex items-center gap-3 justify-end">
                        <span className={`text-3xl font-black ${
                          parseFloat(average) >= 60 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {average}
                        </span>
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 ${
                          parseFloat(average) >= 60 ? 'border-green-200 text-green-600' : 'border-red-200 text-red-600'
                        }`}>
                          <CheckCircle2 size={24} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}

          {activeTab === 'reportes' && (
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 min-w-[1000px] text-[11px] font-sans text-slate-800">
              {/* Report Header */}
              <div className="flex justify-between items-start mb-6 border-b-2 border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-brand-blue rounded flex items-center justify-center">
                    <GraduationCap className="text-white" size={32} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black uppercase leading-tight">CENTRO DON BOSCO, SAN PEDRO CARCHÁ, ALTA VERAPAZ</h1>
                    <h2 className="text-md font-bold text-slate-600 uppercase">ESTADÍSTICA DE ALUMNOS - CICLO ESCOLAR 2026</h2>
                  </div>
                </div>
                <div className="text-right">
                  <div className="w-12 h-12 bg-slate-200 rounded-full mb-2 ml-auto overflow-hidden">
                    <img src="https://picsum.photos/seed/profile/100/100" alt="Profile" referrerPolicy="no-referrer" />
                  </div>
                  <p className="font-bold">{new Date().toLocaleDateString('es-GT')}</p>
                </div>
              </div>

              <div className="grid grid-cols-[1fr_300px] gap-8">
                {/* Main Statistics Table */}
                <div className="space-y-4">
                  <table className="w-full border-collapse border border-slate-800">
                    <thead>
                      <tr className="bg-brand-blue text-white uppercase text-[10px]">
                        <th className="border border-slate-800 px-1 py-1 w-24" rowSpan={2}>Grado</th>
                        <th className="border border-slate-800 px-1 py-1 w-8" rowSpan={2}>Secc.</th>
                        <th className="border border-slate-800 px-1 py-1" colSpan={2}>Carchá</th>
                        <th className="border border-slate-800 px-1 py-1" colSpan={2}>Raxruhá</th>
                        <th className="border border-slate-800 px-1 py-1" colSpan={2}>Chamelco</th>
                        <th className="border border-slate-800 px-1 py-1" rowSpan={2}>Observaciones</th>
                      </tr>
                      <tr className="bg-brand-blue text-white text-[10px]">
                        <th className="border border-slate-800 px-1 py-1 w-10">G. A</th>
                        <th className="border border-slate-800 px-1 py-1 w-10">G. B</th>
                        <th className="border border-slate-800 px-1 py-1 w-10">G. A</th>
                        <th className="border border-slate-800 px-1 py-1 w-10">G. B</th>
                        <th className="border border-slate-800 px-1 py-1 w-10">G. A</th>
                        <th className="border border-slate-800 px-1 py-1 w-10">G. B</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].map((grado, gIdx) => {
                        const maxRows = 3; // 3 sections
                        const bgColor = gIdx === 0 ? 'bg-orange-100' : gIdx === 1 ? 'bg-emerald-100' : gIdx === 2 ? 'bg-amber-100' : gIdx === 3 ? 'bg-slate-100' : 'bg-blue-50';
                        
                        const rows = [];
                        let totalCarchA = 0, totalCarchB = 0, totalRaxA = 0, totalRaxB = 0, totalChamA = 0, totalChamB = 0;

                        for (let i = 1; i <= maxRows; i++) {
                          const cA = stats.matrix[grado]?.['Carchá']?.[i.toString()]?.['A'] || 0;
                          const cB = stats.matrix[grado]?.['Carchá']?.[i.toString()]?.['B'] || 0;
                          const rA = stats.matrix[grado]?.['Raxruhá']?.[i.toString()]?.['A'] || 0;
                          const rB = stats.matrix[grado]?.['Raxruhá']?.[i.toString()]?.['B'] || 0;
                          const chA = stats.matrix[grado]?.['Chamelco']?.[i.toString()]?.['A'] || 0;
                          const chB = stats.matrix[grado]?.['Chamelco']?.[i.toString()]?.['B'] || 0;

                          totalCarchA += cA; totalCarchB += cB; totalRaxA += rA; totalRaxB += rB; totalChamA += chA; totalChamB += chB;

                          rows.push(
                            <tr key={`${grado}-${i}`} className={`${bgColor} border-b border-slate-300`}>
                              {i === 1 && <td className="border border-slate-800 font-bold px-2 py-1 bg-brand-blue text-white" rowSpan={maxRows + 1}>{grado}</td>}
                              <td className="border border-slate-800 text-center font-bold px-1 py-0.5">{i}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{cA || ''}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{cB || ''}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{rA || ''}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{rB || ''}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{chA || ''}</td>
                              <td className="border border-slate-800 text-center px-1 py-0.5">{chB || ''}</td>
                              <td className="border border-slate-800 px-1 py-0.5"></td>
                            </tr>
                          );
                        }

                        // Total row for the grade
                        rows.push(
                          <tr key={`${grado}-total`} className="bg-slate-200 font-black">
                            <td className="border border-slate-800 text-center px-1 py-1 uppercase">Total</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalCarchA}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalCarchB}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalRaxA}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalRaxB}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalChamA}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalChamB}</td>
                            <td className="border border-slate-800 text-center px-1 py-1">{totalCarchA + totalCarchB + totalRaxA + totalRaxB + totalChamA + totalChamB}</td>
                          </tr>
                        );

                        return rows;
                      })}
                    </tbody>
                  </table>

                  {/* Bottom Summary Table */}
                  <div className="mt-8">
                    <h3 className="font-black uppercase mb-2 text-slate-700">RESUMEN POR CENTRO, GRADO Y GRUPO</h3>
                    <table className="w-full border-collapse border border-slate-800 text-center">
                      <thead>
                        <tr className="bg-brand-blue text-white uppercase text-[10px]">
                          <th className="border border-slate-800 px-2 py-1">GRADO</th>
                          <th className="border border-slate-800 px-2 py-1" colSpan={2}>Carchá</th>
                          <th className="border border-slate-800 px-2 py-1" colSpan={2}>Raxruhá</th>
                          <th className="border border-slate-800 px-2 py-1" colSpan={2}>Chamelco</th>
                          <th className="border border-slate-800 px-2 py-1">G. A (Total)</th>
                          <th className="border border-slate-800 px-2 py-1">G. B (Total)</th>
                          <th className="border border-slate-800 px-2 py-1">%</th>
                          <th className="border border-slate-800 px-2 py-1">TOTAL</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].map((grado) => {
                          const cA = Object.values(stats.matrix[grado]?.['Carchá'] || {}).reduce((acc: number, curr: any) => acc + (curr['A'] || 0), 0) as number;
                          const cB = Object.values(stats.matrix[grado]?.['Carchá'] || {}).reduce((acc: number, curr: any) => acc + (curr['B'] || 0), 0) as number;
                          const rA = Object.values(stats.matrix[grado]?.['Raxruhá'] || {}).reduce((acc: number, curr: any) => acc + (curr['A'] || 0), 0) as number;
                          const rB = Object.values(stats.matrix[grado]?.['Raxruhá'] || {}).reduce((acc: number, curr: any) => acc + (curr['B'] || 0), 0) as number;
                          const chA = Object.values(stats.matrix[grado]?.['Chamelco'] || {}).reduce((acc: number, curr: any) => acc + (curr['A'] || 0), 0) as number;
                          const chB = Object.values(stats.matrix[grado]?.['Chamelco'] || {}).reduce((acc: number, curr: any) => acc + (curr['B'] || 0), 0) as number;
                          const totalA = (cA + rA + chA) as number;
                          const totalB = (cB + rB + chB) as number;
                          const total = (totalA + totalB) as number;
                          const grandTotal = students.length || 1;
                          const percent = ((total / grandTotal) * 100).toFixed(0);

                          return (
                            <tr key={`summary-${grado}`} className="border-b border-slate-300">
                              <td className="border border-slate-800 px-2 py-1 text-left font-bold bg-slate-100">{grado}</td>
                              <td className="border border-slate-800 px-2 py-1">{cA}</td>
                              <td className="border border-slate-800 px-2 py-1">{cB}</td>
                              <td className="border border-slate-800 px-2 py-1">{rA}</td>
                              <td className="border border-slate-800 px-2 py-1">{rB}</td>
                              <td className="border border-slate-800 px-2 py-1">{chA}</td>
                              <td className="border border-slate-800 px-2 py-1">{chB}</td>
                              <td className="border border-slate-800 px-2 py-1 bg-blue-50 font-bold">{totalA}</td>
                              <td className="border border-slate-800 px-2 py-1 bg-blue-50 font-bold">{totalB}</td>
                              <td className="border border-slate-800 px-2 py-1">{percent}%</td>
                              <td className="border border-slate-800 px-2 py-1 font-black bg-brand-blue text-white">{total}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-slate-200 font-black uppercase">
                          <td className="border border-slate-800 px-2 py-1 text-right">TOTAL</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Carchá' && s.grupo === 'A').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Carchá' && s.grupo === 'B').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Raxruhá' && s.grupo === 'A').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Raxruhá' && s.grupo === 'B').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Chamelco' && s.grupo === 'A').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.centroEducativo === 'Chamelco' && s.grupo === 'B').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.grupo === 'A').length}</td>
                          <td className="border border-slate-800 px-2 py-1">{students.filter(s => s.grupo === 'B').length}</td>
                          <td className="border border-slate-800 px-2 py-1">100%</td>
                          <td className="border border-slate-800 px-2 py-1 bg-brand-blue text-white">{students.length}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right Side Summary Tables */}
                <div className="space-y-8">
                  {/* Inscritos Table */}
                  <div className="border border-slate-800">
                    <div className="bg-brand-blue text-white px-4 py-1 font-bold text-center uppercase">Inscritos</div>
                    <table className="w-full text-center">
                      <tbody>
                        {['1o. Básico', '2do. Básico', '3ro. Básico', '4to. Bachillerato', '5to. Bachillerato'].map(grado => (
                          <tr key={`inscritos-${grado}`} className="border-b border-slate-300">
                            <td className="px-4 py-1 text-left font-bold bg-slate-100">{grado.split('.')[0]}.</td>
                            <td className="px-4 py-1 border-l border-slate-800">{students.filter(s => s.grado === grado).length}</td>
                          </tr>
                        ))}
                        <tr className="bg-slate-200 font-black">
                          <td className="px-4 py-1 text-left uppercase">Total</td>
                          <td className="px-4 py-1 border-l border-slate-800">{students.length}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Total por Ciclos */}
                  <div className="border border-slate-800">
                    <div className="bg-brand-blue text-white px-4 py-1 font-bold text-center uppercase">Total por ciclos</div>
                    <table className="w-full text-center">
                      <tbody>
                        <tr className="border-b border-slate-300">
                          <td className="px-4 py-1 text-left font-bold bg-slate-100">Básico</td>
                          <td className="px-4 py-1 border-l border-slate-800">{students.filter(s => s.grado.includes('Básico')).length}</td>
                        </tr>
                        <tr className="border-b border-slate-300">
                          <td className="px-4 py-1 text-left font-bold bg-slate-100">Diversificado</td>
                          <td className="px-4 py-1 border-l border-slate-800">{students.filter(s => s.grado.includes('Bachillerato')).length}</td>
                        </tr>
                        <tr className="bg-slate-200 font-black">
                          <td className="px-4 py-1 text-left uppercase">Total</td>
                          <td className="px-4 py-1 border-l border-slate-800">{students.length}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Total por ciclo y por centro */}
                  <div className="border border-slate-800">
                    <div className="bg-brand-blue text-white px-4 py-1 font-bold text-center uppercase">Total por ciclo y por centro</div>
                    <table className="w-full text-center text-[10px]">
                      <thead>
                        <tr className="bg-slate-100 font-bold border-b border-slate-800">
                          <th className="px-2 py-1 text-left">Centro</th>
                          <th className="px-2 py-1 border-l border-slate-800">Básico</th>
                          <th className="px-2 py-1 border-l border-slate-800">Diversificado</th>
                          <th className="px-2 py-1 border-l border-slate-800">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['Carchá', 'Raxruhá', 'Chamelco'].map(sede => {
                          const basico = students.filter(s => s.centroEducativo === sede && s.grado.includes('Básico')).length;
                          const diver = students.filter(s => s.centroEducativo === sede && s.grado.includes('Bachillerato')).length;
                          return (
                            <tr key={`ciclo-centro-${sede}`} className="border-b border-slate-300">
                              <td className="px-2 py-1 text-left font-bold bg-slate-50">{sede}</td>
                              <td className="px-2 py-1 border-l border-slate-800">{basico}</td>
                              <td className="px-2 py-1 border-l border-slate-800">{diver}</td>
                              <td className="px-2 py-1 border-l border-slate-800 font-bold">{basico + diver}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-slate-200 font-black">
                          <td className="px-2 py-1 text-left uppercase">Total</td>
                          <td className="px-2 py-1 border-l border-slate-800">{students.filter(s => s.grado.includes('Básico')).length}</td>
                          <td className="px-2 py-1 border-l border-slate-800">{students.filter(s => s.grado.includes('Bachillerato')).length}</td>
                          <td className="px-2 py-1 border-l border-slate-800">{students.length}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Total personal por centro */}
                  <div className="border border-slate-800">
                    <div className="bg-brand-blue text-white px-4 py-1 font-bold text-center uppercase">Total personal por centro</div>
                    <table className="w-full text-center text-[10px]">
                      <thead>
                        <tr className="bg-slate-100 font-bold border-b border-slate-800">
                          <th className="px-2 py-1 text-left">Centro</th>
                          <th className="px-2 py-1 border-l border-slate-800">Docentes</th>
                          <th className="px-2 py-1 border-l border-slate-800">Instructores</th>
                          <th className="px-2 py-1 border-l border-slate-800">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['Carchá', 'Raxruhá', 'Chamelco'].map(sede => (
                          <tr key={`personal-${sede}`} className="border-b border-slate-300">
                            <td className="px-2 py-1 text-left font-bold bg-slate-50">{sede}</td>
                            <td className="px-2 py-1 border-l border-slate-800">0</td>
                            <td className="px-2 py-1 border-l border-slate-800">0</td>
                            <td className="px-2 py-1 border-l border-slate-800 font-bold">0</td>
                          </tr>
                        ))}
                        <tr className="bg-slate-200 font-black">
                          <td className="px-2 py-1 text-left uppercase">Total</td>
                          <td className="px-2 py-1 border-l border-slate-800">0</td>
                          <td className="px-2 py-1 border-l border-slate-800">0</td>
                          <td className="px-2 py-1 border-l border-slate-800">0</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Print Button */}
              <div className="mt-8 flex justify-end no-print">
                <button 
                  onClick={() => window.print()}
                  className="bg-brand-blue text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-800 transition-all"
                >
                  <FileSpreadsheet size={20} />
                  Imprimir Reporte
                </button>
              </div>
            </div>
          )}

          {activeTab === 'listado' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4 items-end">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Sede</label>
                    <select 
                      value={listFilters.centro}
                      onChange={(e) => setListFilters({...listFilters, centro: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    >
                      <option>Todos</option>
                      <option>Carchá</option>
                      <option>Raxruhá</option>
                      <option>Chamelco</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Grado</label>
                    <select 
                      value={listFilters.grado}
                      onChange={(e) => setListFilters({...listFilters, grado: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    >
                      <option>Todos</option>
                      <option>1o. Básico</option>
                      <option>2do. Básico</option>
                      <option>3ro. Básico</option>
                      <option>4to. Bachillerato</option>
                      <option>5to. Bachillerato</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Sección</label>
                    <select 
                      value={listFilters.seccion}
                      onChange={(e) => setListFilters({...listFilters, seccion: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    >
                      <option>Todas</option>
                      <option>1</option>
                      <option>2</option>
                      <option>3</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Grupo</label>
                    <select 
                      value={listFilters.grupo}
                      onChange={(e) => setListFilters({...listFilters, grupo: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    >
                      <option>Todos</option>
                      <option>A</option>
                      <option>B</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Estado</label>
                    <select 
                      value={listFilters.status}
                      onChange={(e) => setListFilters({...listFilters, status: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    >
                      <option>Todos</option>
                      <option>Activos</option>
                      <option>Retirados</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Edad Min</label>
                    <input 
                      type="number"
                      value={listFilters.edadMin}
                      onChange={(e) => setListFilters({...listFilters, edadMin: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Edad Max</label>
                    <input 
                      type="number"
                      value={listFilters.edadMax}
                      onChange={(e) => setListFilters({...listFilters, edadMax: e.target.value})}
                      className="w-full rounded border-slate-200 p-2 text-xs focus:ring-brand-blue"
                    />
                  </div>
                  <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0 col-span-1 md:col-span-4 lg:col-span-1">
                    <input 
                      type="file" 
                      accept=".xlsx, .xls, .csv" 
                      className="hidden" 
                      id="excel-upload" 
                      onChange={handleImportExcel}
                    />
                    <label 
                      htmlFor="excel-upload"
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-md text-xs cursor-pointer flex-1"
                    >
                      <Upload size={16} />
                      Importar
                    </label>
                    <button 
                      onClick={handleExportListado}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-md text-xs flex-1"
                    >
                      <FileSpreadsheet size={16} />
                      Exportar
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <input 
                    type="text"
                    placeholder="Buscar por Nombre, Apellido o CUI..."
                    value={listFilters.search}
                    onChange={(e) => setListFilters({...listFilters, search: e.target.value})}
                    className="w-full rounded border-slate-200 p-2.5 text-sm focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        {Object.keys(registrationData).map(key => (
                          <th key={key} className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap">
                            {fieldLabels[key] || key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students
                        .filter(s => {
                          const matchCentro = listFilters.centro === 'Todos' || s.centroEducativo === listFilters.centro;
                          const matchGrado = listFilters.grado === 'Todos' || s.grado === listFilters.grado;
                          const matchSeccion = listFilters.seccion === 'Todas' || s.seccion === listFilters.seccion;
                          const matchGrupo = listFilters.grupo === 'Todos' || s.grupo === listFilters.grupo;
                          const matchStatus = listFilters.status === 'Todos' || 
                                             (listFilters.status === 'Activos' && s.activo) || 
                                             (listFilters.status === 'Retirados' && !s.activo);
                          
                          const birthDate = new Date(s.fechaNacimiento);
                          const today = new Date();
                          let sAge = today.getFullYear() - birthDate.getFullYear();
                          const m = today.getMonth() - birthDate.getMonth();
                          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) sAge--;
                          
                          const matchEdadMin = listFilters.edadMin === '' || sAge >= parseInt(listFilters.edadMin);
                          const matchEdadMax = listFilters.edadMax === '' || sAge <= parseInt(listFilters.edadMax);

                          const matchSearch = s.nombres.toLowerCase().includes(listFilters.search.toLowerCase()) || 
                                             s.apellidos.toLowerCase().includes(listFilters.search.toLowerCase()) ||
                                             (s.cui && s.cui.includes(listFilters.search)) ||
                                             (s.numeroRegistro && s.numeroRegistro.includes(listFilters.search));
                          
                          return matchCentro && matchGrado && matchSeccion && matchGrupo && matchStatus && matchEdadMin && matchEdadMax && matchSearch;
                        })
                        .slice(0, 100)
                        .map((student, idx) => {
                          return (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              {Object.keys(registrationData).map(key => (
                                <td key={key} className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                  {key === 'activo' ? (
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${student[key] ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                      {student[key] ? 'ACTIVO' : 'RETIRADO'}
                                    </span>
                                  ) : student[key]?.toString() || ''}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
                <div className="bg-slate-50 px-4 py-2 border-t border-slate-200 text-[10px] text-slate-500 italic">
                  Mostrando los primeros 100 resultados. Use los filtros para refinar la búsqueda.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 px-8 py-3 flex justify-between items-center text-[10px] text-slate-400">
          <p>© 2023 Academia Plus - Análisis de Sistemas I</p>
          <p>Versión 1.0.4 - Desarrollado para Control Académico Centralizado</p>
        </footer>
      </main>
    </div>
  );
}

function SidebarLink({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${
        active 
          ? 'bg-brand-orange text-white shadow-md' 
          : 'text-white/70 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
      {active && <motion.div layoutId="active" className="ml-auto"><CheckCircle2 size={14} /></motion.div>}
    </button>
  );
}

function StatCard({ icon, label, value, trend, trendUp }: { icon: React.ReactNode, label: string, value: string, trend?: string, trendUp?: boolean }) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-slate-50 rounded-lg">
          {icon}
        </div>
        {trend && (
          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
            trendUp === true ? 'bg-green-100 text-green-600' : 
            trendUp === false ? 'bg-red-100 text-red-600' : 
            'bg-slate-100 text-slate-500'
          }`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-black text-slate-800">{value}</p>
    </motion.div>
  );
}

function DashboardTableRow({ label, v1, v2, v3 }: any) {
  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="px-4 py-4 font-medium text-slate-700">{label}</td>
      <td className="text-center px-4 py-4 text-slate-600">{v1}</td>
      <td className="text-center px-4 py-4 text-slate-600">{v2}</td>
      <td className="text-center px-4 py-4 text-slate-600">{v3}</td>
      <td className="text-center px-4 py-4 font-bold text-brand-orange">{v1 + v2 + v3}</td>
    </tr>
  );
}

function EventItem({ date, title, desc }: { date: string, title: string, desc: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-brand-orange/30 transition-all cursor-pointer group">
      <div className="w-16 h-16 bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col items-center justify-center text-brand-orange">
        <span className="text-[10px] font-black uppercase leading-none">{date.split(' ')[0]}</span>
        <span className="text-xl font-black leading-none">{date.split(' ')[1]}</span>
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-slate-800 group-hover:text-brand-orange transition-colors">{title}</h4>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
      <div className="text-slate-300 group-hover:text-brand-orange transition-colors">
        <RotateCcw size={16} className="rotate-180" />
      </div>
    </div>
  );
}
