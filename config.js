// ============================================================
// DATOS QUE CAMBIAN — edita aquí (los textos están en index.html)
// Mis XV · Hellen Jhoani Barrios Romero · Alicia en el País de las Maravillas
// ============================================================
window.XV = {
  nombre: 'Hellen Jhoani',
  // Fecha y hora (hora de Panamá, -05:00)
  fecha: '2027-01-29T21:00:00-05:00',
  fin: '2027-01-30T02:00:00-05:00',
  fechaTexto: 'Viernes 29 de enero de 2027',
  hora: '9:00 p. m.',
  lugar: 'Hotel Summit Rainforest · Salón 360',
  direccion: 'Vía El Paraíso, Panamá',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Summit+Rainforest+Hotel+Panama',

  // Número que recibe confirmaciones, canciones y mensajes (WhatsApp, con código de país, sin + ni espacios)
  whatsapp: '50768817320',

  // Carpeta de Google Drive para que los invitados suban sus fotos
  // (compartida como "Cualquier persona con el enlace — Editor"). Vacío = el botón no se muestra.
  drive: '',

  // Canción de fondo
  cancion: 'media/cancion.mp3',
  cancionTitulo: 'Alicia en el País de las Maravillas',
  cancionInicio: 0, // segundos

  // Fotos de la quinceañera. Vacías = recuadro "Foto de la quinceañera".
  // Después de "|" va qué parte de la foto se ve cuando se recorta (horizontal vertical).
  fotos: {
    portada: '',   // ej. 'media/fotos/portada.webp | 50% 30%'
    frase: '',
    final: '',
    album: ['', '', ''],
  },
};
