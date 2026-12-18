'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import Marca from '@/components/Marca';

export default function Login() {
  const [modo, setModo] = useState('entrar');
  const [f, setF] = useState({ nombre: '', email: '', clave: '' });
  const [msg, setMsg] = useState(null);
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault(); setCargando(true); setMsg(null);
    const r = modo === 'entrar'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.clave })
      : await supabase.auth.signUp({ email: f.email, password: f.clave, options: { data: { nombre: f.nombre } } });
    setCargando(false);
    if (r.error) return setMsg({ tipo: 'error', txt: r.error.message });
    if (modo === 'registro' && !r.data.session) return setMsg({ tipo: 'aviso', txt: 'Te hemos enviado un correo para confirmar la cuenta.' });
    location.href = '/';
  };

  return (
    <div className="app login-pagina" style={{ justifyContent: 'center', padding: 24, gap: 20 }}>
      <div className="hero login-hero">
        <img src="/logo-atlas.png" alt="Atlas sosteniendo el mundo con un pulso" className="login-logo" />
        <Marca tam={34} />
        <span className="sub">Tu fuerza, cardio, movilidad y wellness en un solo sitio.</span>
      </div>
      <form className="tarjeta" onSubmit={enviar}>
        <h2>{modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}</h2>
        {modo === 'registro' && (
          <label>Nombre<input required value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></label>
        )}
        <label>Correo<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Contraseña<input type="password" required minLength={6} value={f.clave} onChange={(e) => setF({ ...f, clave: e.target.value })} /></label>
        {modo === 'registro' && (
          <p className="peq" style={{ margin: 0 }}>
            Al crear la cuenta aceptas que guardemos tus datos de entrenamiento y salud solo para planificar tu entrenamiento.
            Puedes pedir que los borremos en cualquier momento.
          </p>
        )}
        {msg && <div className={msg.tipo}>{msg.txt}</div>}
        <button className="btn" disabled={cargando}>{cargando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}</button>
        <button type="button" className="btn sec" onClick={() => setModo(modo === 'entrar' ? 'registro' : 'entrar')}>
          {modo === 'entrar' ? 'No tengo cuenta' : 'Ya tengo cuenta'}
        </button>
      </form>
    </div>
  );
}
