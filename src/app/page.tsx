"use client";

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Home() {
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'landing'), (docSnap: any) => {
      if (docSnap.exists()) {
        setConfig(docSnap.data());
      }
    });
    return () => unsub();
  }, []);

  return (
    <>
      <HeroSection config={config} />
      <ServicesSection />
      <BenefitsSection />
      <AboutKarelisSection config={config} />
      <TestimonialsSection />
    </>
  );
}

function HeroSection({ config }: { config: any }) {
  return (
    <section className="py-24 text-center" style={{ backgroundColor: 'var(--color-bg)', position: 'relative', overflow: 'hidden' }}>
      <div className="container relative z-10" style={{ zIndex: 10 }}>
        <div style={{ display: 'inline-block', backgroundColor: 'var(--color-yellow)', color: 'black', padding: '0.5rem 1rem', borderRadius: 'var(--radius-pill)', fontWeight: 'bold', marginBottom: '1rem', transform: 'rotate(-2deg)' }}>
          ¡Impulsa el potencial de tus hijos! 🚀
        </div>
        <h1 className="text-green" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: '1.5rem', lineHeight: 1.1 }}>
          {config?.heroTitle || 'Clases de Apoyo y'} <br/>
          <span className="text-purple">{config?.heroSubtitle || 'Tareas Dirigidas'}</span>
        </h1>
        <p className="text-text-light" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 2rem', fontWeight: 500 }}>
          {config?.heroText || 'Transformamos las dudas en confianza. Ayudamos a los pequeños a organizar su tiempo y mejorar su rendimiento académico mientras se divierten aprendiendo.'}
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/inscripcion" className="btn btn-primary animate-float" style={{ fontSize: '1.25rem', padding: '1rem 2rem' }}>
            Inscribir a mi hijo ✨
          </a>
        </div>
        <p style={{ marginTop: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-light)' }}>
          📍 Calle Bocono, El Peñón, Baruta | Lunes a Sábado
        </p>
      </div>

      {/* Decorative elements */}
      <div style={{ position: 'absolute', top: '10%', left: '5%', opacity: 0.1, fontSize: '10rem', transform: 'rotate(-15deg)', zIndex: 0 }}>✏️</div>
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', opacity: 0.1, fontSize: '10rem', transform: 'rotate(15deg)', zIndex: 0 }}>💡</div>
    </section>
  );
}

function ServicesSection() {
  const services = [
    { title: "Tareas Dirigidas", icon: "📚", text: "Acompañamiento diario para asegurar que los deberes se hagan con excelencia." },
    { title: "Refuerzo Académico", icon: "⭐", text: "Atención personalizada para superar cualquier dificultad escolar." },
    { title: "Guía en Proyectos", icon: "🎨", text: "Apoyo en investigaciones y trabajos creativos." },
    { title: "Nivelación", icon: "📈", text: "Puesta al día en materias con rezago." },
    { title: "Lectoescritura", icon: "✍️", text: "Técnicas avanzadas para leer y escribir mejor." },
    { title: "Actividades Lúdicas", icon: "🧩", text: "Aprendizaje a través del juego y la exploración." },
  ];

  return (
    <section id="servicios" className="py-24" style={{ backgroundColor: 'white' }}>
      <div className="container">
        <h2 className="text-center text-green" style={{ fontSize: '2.5rem', marginBottom: '3rem' }}>¿Qué ofrecemos? 🎒</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          {services.map((service, index) => (
            <div key={index} className="card text-center" style={{ borderTop: '4px solid var(--color-yellow)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{service.icon}</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--color-purple)' }}>{service.title}</h3>
              <p style={{ color: 'var(--color-text-light)' }}>{service.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section className="py-24 bg-green text-white text-center">
      <div className="container" style={{ maxWidth: '800px' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'white' }}>Nosotros nos encargamos de los libros, <br/><span className="text-yellow">¡tú encárgate de los abrazos! 🫂</span></h2>
        <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '2rem' }}>
          Sabemos que amas a tus hijos, pero también sabemos que enseñarles después de un largo día de trabajo puede ser agotador. 😫 En nuestro centro, transformamos el estrés en aprendizaje.
        </p>
        <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.1)', padding: '2rem', border: 'none', textAlign: 'left' }}>
          <h3 className="text-yellow" style={{ marginBottom: '1rem' }}>Nuestro Salón Creativo 🧠</h3>
          <p style={{ marginBottom: '1rem', color: 'white' }}>
            Hemos creado el espacio ideal: iluminado, tranquilo y diseñado para que tus hijos se concentren de verdad. Aquí el aprendizaje fluye sin distracciones.
          </p>
          <ul style={{ listStyle: 'none', color: 'white' }}>
            <li className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}><span>✔️</span> Entorno físico que aumenta la retención un 25%</li>
            <li className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}><span>✔️</span> Espacio dedicado que envía un mensaje de importancia educativa</li>
            <li className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}><span>✔️</span> Presencial y a domicilio</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function AboutKarelisSection({ config }: { config: any }) {
  return (
    <section id="karelis" className="py-24" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="container">
        <div className="glass-panel flex-col items-center p-8" style={{ border: '2px dashed var(--color-purple)', backgroundColor: 'white', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ width: '150px', height: '150px', borderRadius: '50%', backgroundColor: 'var(--color-yellow)', marginBottom: '1.5rem', overflow: 'hidden', border: '4px solid var(--color-purple)', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>👩‍🏫</div>
          </div>
          <h2 className="text-purple" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Karelis Leal</h2>
          <p style={{ fontWeight: 600, color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>Lic. Educación Integral</p>
          
          <div style={{ textAlign: 'center', maxWidth: '600px' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              {config?.aboutText1 || '¡Hola, familia! ✨ Soy Karelis, y mi misión es transformar el aprendizaje en una experiencia emocionante para los más pequeños.'}
            </p>
            <p style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>
              {config?.aboutText2 || 'Ofrezco apoyo escolar personalizado, técnicas de estudio creativas y un ambiente seguro y divertido para preguntar y aprender. ¡Me encantaría conocer a tus peques y ayudarlos a brillar! 🌟'}
            </p>
            <a href="https://wa.me/584129700288" className="btn btn-secondary">
              Escríbeme por WhatsApp 📱
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="py-24 bg-white">
      <div className="container">
        <h2 className="text-center text-green" style={{ fontSize: '2rem', marginBottom: '2rem' }}>Lo que dicen nuestros padres 💬</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div className="card" style={{ backgroundColor: 'var(--color-bg)', border: 'none' }}>
            <div className="flex gap-2" style={{ color: 'var(--color-yellow)', marginBottom: '1rem' }}>⭐⭐⭐⭐⭐</div>
            <p style={{ fontStyle: 'italic', marginBottom: '1rem' }}>"Increíble cómo ha mejorado la concentración de mi hijo desde que asiste a Educrea. Las tardes en casa ahora son para disfrutar en familia."</p>
            <p style={{ fontWeight: 600, color: 'var(--color-green)' }}>- María P., Mamá de Luis (8 años)</p>
          </div>
          <div className="card" style={{ backgroundColor: 'var(--color-bg)', border: 'none' }}>
            <div className="flex gap-2" style={{ color: 'var(--color-yellow)', marginBottom: '1rem' }}>⭐⭐⭐⭐⭐</div>
            <p style={{ fontStyle: 'italic', marginBottom: '1rem' }}>"La profe Karelis tiene una paciencia de oro. Mi hija no quería leer, y ahora espera con ansias su turno de tareas dirigidas."</p>
            <p style={{ fontWeight: 600, color: 'var(--color-green)' }}>- José A., Papá de Ana (6 años)</p>
          </div>
        </div>
        
        {/* FAQ Area - Value Add */}
        <div className="mt-16" style={{ marginTop: '4rem', maxWidth: '800px', margin: '4rem auto 0' }}>
          <h3 className="text-center text-purple" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Preguntas Frecuentes</h3>
          <details style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
            <summary style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-green)' }}>¿A partir de qué edad reciben niños?</summary>
            <p style={{ marginTop: '0.5rem', color: 'var(--color-text-light)' }}>Recibimos niños a partir de los 4 años. Atendemos estudiantes de Educación Inicial y Primaria.</p>
          </details>
          <details style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
            <summary style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-green)' }}>¿Tienen servicio a domicilio?</summary>
            <p style={{ marginTop: '0.5rem', color: 'var(--color-text-light)' }}>¡Sí! Ofrecemos modalidad Presencial (en nuestro Salón Creativo) y a domicilio según tus necesidades.</p>
          </details>
          <details style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
            <summary style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-green)' }}>¿Cuáles son los métodos de pago?</summary>
            <p style={{ marginTop: '0.5rem', color: 'var(--color-text-light)' }}>Aceptamos Pago Móvil, transferencias y efectivo. Para tu comodidad, todo el proceso de inscripción y validación de pago se realiza digitalmente en esta plataforma.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
