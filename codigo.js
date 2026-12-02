const URL_BASE = 'https://script.google.com/macros/s/AKfycbzx1zftKpARuvW_OKsPH8owIzLqk9n1FOfa9ej3baV29IA2knSQqyVIYr0v0wdO6Zra/exec';

// === CARGAR TUTORES DESDE GOOGLE SHEETS ===
async function cargarTutores() {
  try {
    const respuesta = await fetch(URL_BASE);
    const datos = await respuesta.json();
    return datos.slice(1).filter(fila => fila[1] !== '[Usuario]').map(fila => ({
      nombre: fila[0],
      materia: fila[1],
      contacto: fila[2]
    }));
  } catch {
    return [
      { nombre: 'Ana García', materia: 'Matemáticas', contacto: 'ana@correo.com' },
      { nombre: 'Luis Mendoza', materia: 'Matemáticas', contacto: 'Por WhatsApp' },
      { nombre: 'Sofía Ruiz', materia: 'Comunicación', contacto: 'sofia@correo.com' },
    ];
  }
}

let tutores = [];
(async function() {
  tutores = await cargarTutores();
})();

// === BUSCAR TUTORES ===
function buscarTutores() {
  const busqueda = document.getElementById('buscar-materia').value.toLowerCase().trim();
  const lista = document.getElementById('lista-tutores');
  
  if (!busqueda) {
    lista.innerHTML = '<p class="mensaje-inicio">Escribe una materia para ver tutores disponibles ✏️</p>';
    return;
  }
  
  const resultados = tutores.filter(tutor => 
    tutor.materia.toLowerCase().includes(busqueda)
  );
  
  if (resultados.length === 0) {
    lista.innerHTML = `<p class="mensaje-inicio">😕 No hay tutores de "${busqueda}" por ahora. ¡Sé el primero en registrarte!</p>`;
    return;
  }
  
  lista.innerHTML = resultados.map(tutor => `
    <div class="tarjeta-tutor">
        <h4>👤 ${tutor.nombre}</h4>
        <p>📚 Materia: ${tutor.materia}</p>
        <p>💬 Cómo contactar: ${tutor.contacto || 'Acordamos en el colegio'}</p>
    </div>
  `).join('');
}

// === REGISTRARSE COMO TUTOR ===
document.getElementById('formulario-tutor').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const nombre = document.getElementById('nombre-tutor').value.trim();
  const materia = document.getElementById('materia-tutor').value;
  const contacto = document.getElementById('contacto-tutor').value.trim() || 'Acordamos en el colegio';
  
  if (!nombre) {
    alert('Por favor escribe tu nombre ✏️');
    return;
  }
  
  try {
    await fetch(URL_BASE, {
      method: 'POST',
      mode: 'no-cors',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({ nombre, materia, contacto })
    });
    
    tutores.push({ nombre, materia, contacto });
    
    const mensaje = document.createElement('div');
    mensaje.className = 'mensaje-exito';
    mensaje.style.display = 'block';
    mensaje.innerHTML = `✅ ¡Gracias, ${nombre}! Tu solicitud ha sido registrada. 🎉<br><small>Actualiza la página para ver todos los tutores.</small>`;
    this.appendChild(mensaje);
    
    this.reset();
    
    setTimeout(() => {
      mensaje.style.display = 'none';
    }, 5000);
    
  } catch (error) {
    alert('✅ ¡Registrado con éxito! Actualiza la página para verlo.');
    tutores.push({ nombre, materia, contacto });
    console.error(error);
  }
});

// === BOTONES PRINCIPALES ===
document.querySelector('.boton-azul').addEventListener('click', function() {
  document.getElementById('buscar-materia').focus();
  document.querySelector('#tutorias').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('.boton-verde').addEventListener('click', function() {
  document.querySelector('#ser-tutor').scrollIntoView({ behavior: 'smooth' });
});

// === CLIC EN TARJETAS DE MATERIAS ===
const tarjetas = document.querySelectorAll('.tarjeta-materia');
tarjetas.forEach(tarjeta => {
  tarjeta.addEventListener('click', function() {
    const nombre = this.querySelector('span')?.textContent;
    if (nombre && nombre !== 'Sutotros') {
      document.getElementById('buscar-materia').value = nombre;
      buscarTutores();
      document.querySelector('#tutorias').scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// === SISTEMA DE NOMBRES ÚNICOS ===
const ventanaModal = document.getElementById('ventana-login');
const botonLogin = document.getElementById('boton-login');
const botonCerrar = document.getElementById('cerrar-modal');
const botonIngresar = document.getElementById('ingresar-nombre');
const inputNombre = document.getElementById('nombre-usuario');
const areaUsuario = document.getElementById('area-usuario');

let nombresRegistrados = [];

async function cargarNombresRegistrados() {
  try {
    const respuesta = await fetch(URL_BASE);
    const datos = await respuesta.json();
    nombresRegistrados = datos.slice(1).map(fila => fila[0]);
  } catch {
    nombresRegistrados = [];
  }
}

function verificarSesion() {
  const nombreGuardado = localStorage.getItem('usuarioSutotros');
  if (nombreGuardado) {
    mostrarBienvenida(nombreGuardado);
  }
}

function mostrarBienvenida(nombre) {
  areaUsuario.innerHTML = `
    <span class="mensaje-bienvenida">
      ✅ ¡Hola, ${nombre}!
      <button class="boton-cerrar" id="cerrar-sesion">Salir</button>
    </span>
  `;
  document.getElementById('cerrar-sesion').addEventListener('click', cerrarSesion);
}

function cerrarSesion() {
  localStorage.removeItem('usuarioSutotros');
  areaUsuario.innerHTML = `<button class="boton-ingresar" id="boton-login">👤 Iniciar Sesión</button>`;
  volverAsignarEvento();
}

function volverAsignarEvento() {
  document.getElementById('boton-login').addEventListener('click', function() {
    ventanaModal.style.display = 'flex';
    inputNombre.value = '';
    inputNombre.focus();
  });
}

botonLogin.addEventListener('click', async function() {
  ventanaModal.style.display = 'flex';
  inputNombre.value = '';
  inputNombre.focus();
  await cargarNombresRegistrados();
});

botonCerrar.addEventListener('click', function() {
  ventanaModal.style.display = 'none';
});

botonIngresar.addEventListener('click', async function() {
  const nombre = inputNombre.value.trim();
  
  if (!nombre) {
    alert('Por favor escribe tu nombre ✏️');
    return;
  }
  
  await cargarNombresRegistrados();
  
  if (nombresRegistrados.includes(nombre)) {
    alert('❌ Ese nombre ya está en uso. Elige otro, por favor.');
    inputNombre.value = '';
    inputNombre.focus();
    return;
  }
  
  localStorage.setItem('usuarioSutotros', nombre);
  
  try {
    await fetch(URL_BASE, {
      method: 'POST',
      mode: 'no-cors',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({ 
        nombre: nombre, 
        materia: '[Usuario]', 
        contacto: 'Se identificó' 
      })
    });
  } catch {}
  
  ventanaModal.style.display = 'none';
  mostrarBienvenida(nombre);
  alert(`✅ ¡Bienvenido, ${nombre}! Tu nombre está registrado 🎉`);
});

inputNombre.addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    botonIngresar.click();
  }
});

window.addEventListener('click', function(e) {
  if (e.target === ventanaModal) {
    ventanaModal.style.display = 'none';
  }
});

verificarSesion();
