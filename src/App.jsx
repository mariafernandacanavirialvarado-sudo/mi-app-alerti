import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  Bell, 
  BellOff,
  Calendar as CalendarIcon, 
  Clock, 
  Mic, 
  Moon, 
  Plus, 
  Sun, 
  Trash2, 
  LayoutDashboard, 
  BookOpen, 
  AlertCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Mail,
  Lock,
  LogIn,
  UserPlus,
  Eye,
  EyeOff
} from 'lucide-react';
 
// --- CONFIGURACIÓN DE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyB9puhzXIhm24ky6IDGy03xFM9fEJKnZ-Y",
  authDomain: "alerti-f2ed9.firebaseapp.com",
  projectId: "alerti-f2ed9",
  storageBucket: "alerti-f2ed9.firebasestorage.app",
  messagingSenderId: "114032436365",
  appId: "1:114032436365:web:4593a4f523562b06336ec4",
  measurementId: "G-EB1QDLSY8X"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const messaging = getMessaging(app);
const appId = "alerti-app";
 
const getPriorityStyles = (priority) => {
  switch (priority) {
    case 'Alta': return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/20' };
    case 'Media': return { border: 'border-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    case 'Baja': return { border: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/20' };
    default: return { border: 'border-blue-500', text: 'text-blue-400', bg: 'bg-blue-500/20' };
  }
};
 
const getPriorityWeight = (priority) => {
  if (priority === 'Alta') return 3;
  if (priority === 'Media') return 2;
  if (priority === 'Baja') return 1;
  return 0;
};
 
// --- PANTALLA DE AUTENTICACIÓN ---
function AuthScreen({ darkMode }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        await signOut(auth);
        setSuccess('Cuenta creada. Por favor, inicia sesión.');
        setIsLogin(true);
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      console.error("Auth error:", err.code);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Credenciales incorrectas.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('El correo ya está registrado.');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña es muy débil (mínimo 6 caracteres).');
      } else {
        setError('Ocurrió un error al intentar acceder.');
      }
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className={`w-full max-w-md p-8 rounded-[2.5rem] border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} shadow-2xl`}>
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-800 p-4 rounded-2xl text-white mb-4">
            <BookOpen size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight">ALERTI</h1>
          <p className="text-slate-400 text-sm mt-2">{isLogin ? 'Inicia sesión para continuar' : 'Crea tu cuenta académica'}</p>
        </div>
 
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-xs font-bold flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
 
        {success && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-2xl text-green-400 text-xs font-bold flex items-center gap-2">
            <Bell size={16} /> {success}
          </div>
        )}
 
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-500 ml-2 tracking-widest">Correo Electrónico</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-800/20 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                placeholder="usuario@universidad.com"
              />
            </div>
          </div>
 
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-slate-500 ml-2 tracking-widest">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800/20 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-12 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-400 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
 
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-blue-800 hover:bg-blue-700 text-white font-black rounded-2xl text-[10px] uppercase shadow-xl shadow-blue-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
            ) : (
              <>
                {isLogin ? <LogIn size={16} /> : <UserPlus size={16} />}
                {isLogin ? 'Ingresar ahora' : 'Registrarme'}
              </>
            )}
          </button>
        </form>
 
        <div className="mt-8 pt-6 border-t border-slate-700/30 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); setShowPassword(false); }}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
          >
            {isLogin ? '¿No tienes cuenta? Crea una aquí' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
 
export default function App() {
  // FIX 1: user empieza en null y NO se llama signInAnonymously
  // Así siempre se muestra el login primero
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [view, setView] = useState('dashboard'); 
  const [darkMode, setDarkMode] = useState(true);
  const [events, setEvents] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [fullscreenAlert, setFullscreenAlert] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
 
  const notifiedIds = useRef(new Set());
 const enableNotifications = async () => {
  try {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setNotificationsEnabled(true);
      alert("Notificaciones activadas");
    } else {
      alert("Permiso denegado");
    }
  } catch (error) {
    console.error(error);
  }
};
  // Solo escuchamos cambios de auth — sin signInAnonymously
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);
 
  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'artifacts', appId, 'users', user.uid, 'events');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(docs);
    }, (error) => console.error("Error Firestore:", error));
    return () => unsubscribe();
  }, [user]);
 
  useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      const currentDateStr = now.toISOString().split('T')[0];
      const currentTimeStr = now.toTimeString().slice(0, 5);
 
      events.forEach(async (event) => {
        if (event.completed) return;
 
        const eventDateTime = new Date(`${event.date}T${event.time}:00`);
        const isPast = eventDateTime < now;
        const isNow = event.date === currentDateStr && event.time === currentTimeStr;
 
        if (isNow && notificationsEnabled) {
          const key = `${event.id}-${event.time}`;
          if (!notifiedIds.current.has(key)) {
            setFullscreenAlert(event);
            if (Notification.permission === "granted") {
  new Notification("ALERTI", {
    body: `${event.title} - ${event.subject}`,
    icon: "/icon.png"
  });
}
            notifiedIds.current.add(key);
            try {
              const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.frequency.setValueAtTime(523, audioCtx.currentTime);
              gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
              osc.start();
              osc.stop(audioCtx.currentTime + 1);
            } catch (e) { console.log("Audio bloqueado"); }
          }
        }
 
        if (isPast && !event.completed && user) {
          try {
            const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'events', event.id);
            await updateDoc(docRef, { completed: true });
          } catch (err) {
            console.error("Error al completar automáticamente:", err);
          }
        }
      });
    };
    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [events, notificationsEnabled, user]);
 
  const handleEventSubmit = async (data) => {
    if (!user) return;
    try {
      if (editingEvent) {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'events', editingEvent.id);
        await updateDoc(docRef, data);
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'events'), {
          ...data,
          createdAt: new Date().toISOString(),
          completed: false
        });
      }
      setIsModalOpen(false);
      setEditingEvent(null);
    } catch (err) { console.error(err); }
  };
 
  const deleteEvent = async (id) => {
    if (!user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'events', id));
  };
 
  // Pantalla de carga hasta que Firebase confirme el estado de auth
  if (!authReady) return (
    <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500"></div>
    </div>
  );
 
  // FIX 1: Si no hay usuario logueado, siempre muestra el login
  if (!user) return <AuthScreen darkMode={darkMode} />;
 
  return (
    <div className={`${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} min-h-screen transition-colors duration-300 font-sans`}>
      
      {fullscreenAlert && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-blue-700 p-6 text-white">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="bg-white text-blue-700 w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-bounce">
              <Bell size={48} />
            </div>
            <h2 className="text-4xl font-black uppercase tracking-tight">¡Es el Momento!</h2>
            <div className="bg-blue-900/50 p-6 rounded-3xl border border-blue-500">
              <h3 className="text-2xl font-bold">{fullscreenAlert.title}</h3>
              <p className="text-lg opacity-80">{fullscreenAlert.subject}</p>
              <div className="flex items-center justify-center gap-2 mt-4 text-sm font-mono">
                <Clock size={16}/> {fullscreenAlert.time}
              </div>
            </div>
            <button onClick={() => setFullscreenAlert(null)} className="w-full py-5 bg-white text-blue-700 font-black rounded-2xl shadow-xl hover:bg-slate-100 transition-all active:scale-95 text-lg">ENTENDIDO</button>
          </div>
        </div>
      )}
 
      {/* Sidebar — color bg-blue-900 igual al botón activo */}
      <aside className="fixed left-0 top-0 h-full w-20 md:w-64 border-r border-blue-950 bg-blue-900 z-30 transition-all">
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10 overflow-hidden">
            <div className="bg-blue-700 p-2 rounded-lg text-white shrink-0"><BookOpen size={24} /></div>
            <h1 className="font-bold text-xl hidden md:block whitespace-nowrap text-white">ALERTI</h1>
          </div>
          <nav className="flex flex-col gap-4 flex-1">
            <NavItem icon={<LayoutDashboard />} label="Tareas y Exámenes" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
            <NavItem icon={<CalendarIcon />} label="Calendario" active={view === 'calendar'} onClick={() => setView('calendar')} />
            <NavItem icon={<Edit3 />} label="Editar" active={view === 'tasks'} onClick={() => setView('tasks')} />
          </nav>
          <div className="pt-6 border-t border-blue-800">
            <div className="px-3 py-2 mb-2 hidden md:block">
               <p className="text-[9px] font-bold text-blue-300 uppercase truncate tracking-tighter opacity-70">{user.email || "Usuario"}</p>
            </div>
            <button onClick={() => setDarkMode(!darkMode)} className="flex items-center gap-3 p-3 w-full rounded-xl hover:bg-blue-800 transition-colors mb-2 text-blue-200">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span className="hidden md:block text-sm">Tema</span>
            </button>
            <button onClick={() => signOut(auth)} className="flex items-center gap-3 p-3 w-full rounded-xl hover:bg-red-500/20 text-red-400 transition-colors">
              <LogOut size={20} />
              <span className="hidden md:block text-sm">Salir</span>
            </button>
          </div>
        </div>
      </aside>
 
      {/* Main Content */}
      <main className="pl-24 md:pl-72 pt-10 p-6 md:p-12 min-h-screen">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
          <div>
            <h2 className="text-2xl font-bold">
              {view === 'dashboard' ? 'Tareas y Exámenes' : view === 'calendar' ? 'Calendario' : 'Editar Actividades'}
            </h2>
            <p className="text-slate-400 text-sm">Gestiona tus tareas y exámenes en tiempo real.</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button
  onClick={enableNotifications}
  className={`p-3 rounded-xl transition-all flex items-center gap-2 ${
    notificationsEnabled
      ? 'bg-green-500/10 text-green-400 border border-green-500/30'
      : 'bg-blue-900/50 text-blue-300 border border-blue-800'
  }`}
>
  {notificationsEnabled ? <Bell size={24} /> : <BellOff size={24} />}
  
  <span className="text-[10px] font-bold uppercase hidden lg:block">
    {notificationsEnabled ? 'On' : 'Off'}
  </span>
</button>
            <button 
              onClick={() => { setEditingEvent(null); setIsModalOpen(true); }} 
              className="bg-blue-800 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/30 active:scale-95 whitespace-nowrap min-h-[48px] font-bold"
            >
              <Plus size={20} />
              <span>Nueva Tarea / Examen</span>
            </button>
          </div>
        </header>
 
        {view === 'dashboard' && <DashboardView events={events} />}
        {view === 'calendar' && <CalendarView events={events} onEdit={(ev) => { setEditingEvent(ev); setIsModalOpen(true); }} />}
        {view === 'tasks' && <TasksView events={events} onEdit={(ev) => { setEditingEvent(ev); setIsModalOpen(true); }} onDelete={(id) => deleteEvent(id)} />}
      </main>
 
      {isModalOpen && (
        <EventModal 
          isOpen={isModalOpen} 
          onClose={() => { setIsModalOpen(false); setIsListening(false); }} 
          onSubmit={handleEventSubmit} 
          initialData={editingEvent}
          isListening={isListening}
          setIsListening={setIsListening}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}
 
function NavItem({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick} 
      className={`flex items-center gap-3 p-3 rounded-xl transition-all ${active ? 'bg-blue-700 text-white shadow-md' : 'text-blue-200 hover:bg-blue-800 hover:text-white'}`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="hidden md:block font-medium">{label}</span>
    </button>
  );
}
 
// FIX 2: Estadísticas corregidas — conteo separado y preciso
function DashboardView({ events }) {
  const stats = useMemo(() => {
    const tasks = events.filter(e => e.type === 'Tarea');
    const exams = events.filter(e => e.type === 'Examen');
    return {
      tasks: tasks.length,
      exams: exams.length,
      pending: events.filter(e => !e.completed).length,
      completed: events.filter(e => e.completed).length,
    };
  }, [events]);
 
  const upcoming = useMemo(() => {
    const now = new Date();
    return [...events]
      .filter(e => {
        const eventDateTime = new Date(`${e.date}T${e.time}:00`);
        return !e.completed && eventDateTime > now;
      })
      .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
      .slice(0, 6);
  }, [events]);
 
  return (
    // FIX 3: todos los fondos cambiados a azul-900 (igual al sidebar)
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard label="Tareas" value={stats.tasks} color="blue" />
        <StatCard label="Exámenes" value={stats.exams} color="yellow" />
        <StatCard label="Pendientes" value={stats.pending} color="red" />
        <StatCard label="Completas" value={stats.completed} color="green" />
        <div className="col-span-full bg-blue-900 border border-blue-800 p-8 rounded-3xl mt-2 flex items-center justify-between text-blue-300">
          <div>
            <h3 className="font-bold text-lg text-white">Resumen Académico</h3>
            <p className="text-sm opacity-70">
              {stats.pending === 0 ? '¡Todo al día!' : `Total de ${stats.pending} pendiente${stats.pending !== 1 ? 's' : ''}.`}
            </p>
          </div>
          <AlertCircle size={32} />
        </div>
      </div>
 
      {/* Panel "Próximos" — azul oscuro */}
      <div className="bg-blue-900 p-8 rounded-3xl border border-blue-800 shadow-sm">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-blue-300">
          <Clock size={20}/> Próximos
        </h3>
        <div className="flex flex-col gap-6">
          {upcoming.length === 0 
            ? <p className="text-blue-400 text-sm italic">Sin eventos futuros.</p> 
            : upcoming.map(ev => {
                const styles = getPriorityStyles(ev.priority);
                return (
                  <div key={ev.id} className={`border-l-4 ${styles.border} pl-4 py-2 bg-blue-800/50 rounded-r-xl`}>
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm truncate text-white">{ev.title}</h4>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${styles.bg} ${styles.text}`}>
                        {ev.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-blue-400 uppercase font-bold">{ev.date} • {ev.time}</p>
                  </div>
                );
              })
          }
        </div>
      </div>
    </div>
  );
}
 
function TasksView({ events, onEdit, onDelete }) {
  const sorted = useMemo(() => {
    return [...events].sort((a, b) => {
      const weightA = getPriorityWeight(a.priority);
      const weightB = getPriorityWeight(b.priority);
      if (weightA !== weightB) return weightB - weightA;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [events]);
 
  return (
    // FIX 3: tarjetas azul-900
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {sorted.length === 0 
        ? <p className="col-span-full text-center py-20 text-slate-500">No hay registros aún.</p> 
        : sorted.map(ev => {
            const styles = getPriorityStyles(ev.priority);
            return (
              <div key={ev.id} className={`bg-blue-900 p-8 rounded-3xl border-2 ${styles.border} hover:scale-[1.02] transition-all shadow-sm`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col gap-2">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase w-fit ${ev.type === 'Examen' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-700/50 text-blue-300'}`}>
                      {ev.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase w-fit ${styles.bg} ${styles.text}`}>
                      Prioridad {ev.priority}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(ev)} className="p-2 bg-blue-700/50 text-blue-300 rounded-lg hover:bg-blue-600 hover:text-white transition-all"><Edit3 size={16}/></button>
                    <button onClick={() => onDelete(ev.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16}/></button>
                  </div>
                </div>
                <h3 className="font-bold text-lg leading-tight mb-1 truncate text-white">{ev.title}</h3>
                <p className="text-sm text-blue-300 mb-6 truncate">{ev.subject}</p>
                <div className="flex flex-col gap-2 border-t border-blue-800 pt-4">
                  <div className="flex items-center gap-2 text-xs text-blue-400 font-mono"><Clock size={14} /> {ev.date} @ {ev.time}</div>
                  <button 
                    onClick={() => onEdit(ev)}
                    className="w-full mt-2 py-4 bg-blue-800 text-blue-300 hover:bg-blue-700 hover:text-white rounded-xl text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2"
                  >
                    <Edit3 size={14}/> Corregir Datos
                  </button>
                </div>
              </div>
            );
          })
      }
    </div>
  );
}
 
function CalendarView({ events, onEdit }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthName = currentDate.toLocaleDateString('es', { month: 'long', year: 'numeric' });
 
  return (
    // FIX 3: calendario azul-900
    <div className="bg-blue-900 p-8 rounded-3xl border border-blue-800">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-xl capitalize text-white">{monthName}</h3>
        <div className="flex gap-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth()-1))} className="p-2 hover:bg-blue-800 rounded-lg text-blue-300"><ChevronLeft/></button>
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth()+1))} className="p-2 hover:bg-blue-800 rounded-lg text-blue-300"><ChevronRight/></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px bg-blue-800 border border-blue-800 rounded-xl overflow-hidden">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => (
          <div key={d} className="bg-blue-950 p-2 text-center text-[10px] font-bold text-blue-400">{d}</div>
        ))}
        {Array.from({length: firstDay}).map((_, i) => (
          <div key={i} className="bg-blue-950 h-24 opacity-30"></div>
        ))}
        {Array.from({length: daysInMonth}).map((_, i) => {
          const ds = `${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;
          const evs = events.filter(e => e.date === ds);
          return (
            <div key={i} className="bg-blue-950 h-24 p-1 border-t border-l border-blue-800 hover:bg-blue-900 transition-colors overflow-hidden">
              <span className="text-[10px] font-bold text-blue-400">{i+1}</span>
              <div className="flex flex-col gap-px mt-1">
                {evs.map(e => {
                  const styles = getPriorityStyles(e.priority);
                  return (
                    <div key={e.id} onClick={() => onEdit(e)} className={`text-[7px] truncate p-0.5 ${styles.bg} ${styles.text} rounded cursor-pointer border-l ${styles.border}`}>
                      {e.title}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
 
// FIX 3: StatCard en azul-900
function StatCard({ label, value, color }) {
  const colors = { 
    blue: 'text-blue-400', 
    yellow: 'text-yellow-400', 
    red: 'text-red-400', 
    green: 'text-green-400' 
  };
  return (
    <div className="bg-blue-900 p-6 rounded-2xl border border-blue-800 flex flex-col items-center justify-center min-h-[110px]">
      <span className={`text-2xl font-bold ${colors[color]}`}>{value}</span>
      <span className="text-[10px] text-blue-300 font-bold uppercase mt-1">{label}</span>
    </div>
  );
}
 
function EventModal({ isOpen, onClose, onSubmit, initialData, isListening, setIsListening, darkMode }) {
  const [formData, setFormData] = useState(initialData || {
    title: '', subject: '', date: new Date().toISOString().split('T')[0], time: '08:00', priority: 'Media', type: 'Tarea'
  });
 
  const handleSpeech = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Tu navegador no soporta reconocimiento de voz.");
      return;
    }
    
    const rec = new Recognition();
    rec.lang = 'es-ES';
    rec.continuous = false;
    rec.interimResults = false;
    
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript.toLowerCase();
      let updatedData = { ...formData };
 
      const titleMatch = text.match(/(?:nombre|título|titula|llamado)\s+(.+?)(?=\s+(?:materia|fecha|hora|categoría|prioridad|$))/i);
      if (titleMatch) updatedData.title = titleMatch[1].trim().charAt(0).toUpperCase() + titleMatch[1].slice(1);
 
      const subjectMatch = text.match(/(?:materia|asignatura|clase)\s+(.+?)(?=\s+(?:nombre|título|fecha|hora|categoría|prioridad|$))/i);
      if (subjectMatch) updatedData.subject = subjectMatch[1].trim().charAt(0).toUpperCase() + subjectMatch[1].slice(1);
 
      const dateSection = text.match(/(?:fecha|día|el día|para el)\s+(.+?)(?=\s+(?:nombre|título|materia|hora|categoría|prioridad|$))/i);
      if (dateSection) {
        const dateStr = dateSection[1];
        if (dateStr.includes("mañana")) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          updatedData.date = tomorrow.toISOString().split('T')[0];
        } else {
          const numbers = dateStr.match(/\d+/g);
          if (numbers && numbers.length >= 2) {
            const day = numbers[0].padStart(2, '0');
            const month = numbers[1].padStart(2, '0');
            const year = numbers[2] || new Date().getFullYear();
            updatedData.date = `${year}-${month}-${day}`;
          }
        }
      }
 
      const timeMatch = text.match(/(?:hora|a las)\s+(\d{1,2})(?::| y | )?(\d{0,2})/i);
      if (timeMatch) {
        const hh = timeMatch[1].padStart(2, '0');
        const mm = (timeMatch[2] || '00').padStart(2, '0');
        updatedData.time = `${hh}:${mm}`;
      }
 
      if (text.includes("examen") || text.includes("parcial")) updatedData.type = "Examen";
      else if (text.includes("tarea") || text.includes("proyecto")) updatedData.type = "Tarea";
 
      if (text.includes("prioridad alta")) updatedData.priority = "Alta";
      else if (text.includes("prioridad media")) updatedData.priority = "Media";
      else if (text.includes("prioridad baja")) updatedData.priority = "Baja";
 
      setFormData(updatedData);
    };
 
    rec.onerror = () => setIsListening(false);
    rec.start();
  };
 
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg rounded-[2.5rem] p-8 border bg-blue-900 border-blue-800 text-white shadow-2xl">
        
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">{initialData ? 'Corregir Datos' : 'Nueva Actividad'}</h3>
        </div>
        
        <div className="mb-8 p-6 bg-blue-800/50 border border-blue-700 rounded-3xl flex items-center gap-6">
          <button 
            type="button" 
            onClick={handleSpeech} 
            className={`shrink-0 w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 ${isListening ? 'bg-red-500 animate-pulse ring-4 ring-red-500/30' : 'bg-blue-600 hover:bg-blue-500'} text-white`}
          >
            <Mic size={28} />
          </button>
          <div>
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mb-1">Dictado por Voz</p>
            <p className="text-xs text-blue-200 leading-relaxed">
              Pulsa el círculo y di: <br/>
              <span className="italic opacity-80">"Nombre... Materia... Fecha..."</span>
            </p>
          </div>
        </div>
 
        <form onSubmit={e => { e.preventDefault(); onSubmit(formData); }} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Nombre</label>
            <input 
              type="text" required value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-blue-400" 
              placeholder="Ej: Proyecto de Grado" 
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Materia</label>
            <input 
              type="text" required value={formData.subject} 
              onChange={e => setFormData({...formData, subject: e.target.value})} 
              className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-blue-400" 
              placeholder="Ej: Cálculo I" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Fecha</label>
              <input 
                type="date" required value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})} 
                className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm outline-none text-white" 
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Hora</label>
              <input 
                type="time" required value={formData.time} 
                onChange={e => setFormData({...formData, time: e.target.value})} 
                className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm outline-none text-white" 
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Categoría</label>
              <select 
                value={formData.type} 
                onChange={e => setFormData({...formData, type: e.target.value})} 
                className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm appearance-none outline-none text-white"
              >
                <option>Tarea</option><option>Examen</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-blue-300 mb-1 block tracking-wider">Prioridad</label>
              <select 
                value={formData.priority} 
                onChange={e => setFormData({...formData, priority: e.target.value})} 
                className="w-full bg-blue-800/50 border border-blue-700 rounded-2xl p-4 text-sm appearance-none outline-none text-white"
              >
                <option>Alta</option><option>Media</option><option>Baja</option>
              </select>
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-blue-300 font-bold text-[10px] uppercase hover:bg-blue-800 rounded-2xl transition-all">Cancelar</button>
            <button type="submit" className="flex-1 py-4 bg-blue-700 hover:bg-blue-600 text-white font-black rounded-2xl text-[10px] uppercase shadow-xl active:scale-95 transition-all">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
}


