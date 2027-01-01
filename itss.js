// Datos de una oferta para el formulario del Buzón de la Inspección de Trabajo (ITSS).
// https://oeitss.mites.gob.es/buzonitss/ — los nombres de provincia, actividad y los límites son los de ese formulario.
// Lo que no se sabe con seguridad queda vacío: la página pide a la persona que lo rellene.
(function () {
  const SITE = 'https://developingprogress.github.io/salarios-es/';
  const MAX_FIELD = 60;
  const MAX_TEXT = 800;

  // Provincia del formulario -> municipios. Los que no están se dejan para que los elija la persona.
  const PROVINCES = {
    'Araba/ Álava': 'Vitoria-Gasteiz|Vitoria|Gasteiz|Llodio|Laudio|Amurrio',
    'Albacete': 'Albacete|Hellín|Almansa|Villarrobledo',
    'Alacant/ Alicante': 'Alicante|Alacant|Elche|Elx|Torrevieja|Orihuela|Benidorm|Alcoy|Alcoi|Elda|San Vicente del Raspeig|Dénia|Denia|Villena|Petrer|Santa Pola|Crevillent|Jávea|Xàbia',
    'Almería': 'Almería|Roquetas de Mar|El Ejido|Níjar|Vícar',
    'Ávila': 'Ávila',
    'Badajoz': 'Badajoz|Mérida|Don Benito|Almendralejo|Zafra',
    'Illes Balears': 'Palma|Palma de Mallorca|Calvià|Ibiza|Eivissa|Manacor|Llucmajor|Marratxí|Inca|Mahón|Maó|Alcúdia',
    'Barcelona': 'Barcelona|Hospitalet de Llobregat|L’Hospitalet de Llobregat|Badalona|Terrassa|Sabadell|Mataró|Santa Coloma de Gramenet|Cornellà de Llobregat|Sant Boi de Llobregat|Sant Cugat del Vallès|Rubí|Manresa|Vilanova i la Geltrú|Viladecans|Castelldefels|El Prat de Llobregat|Granollers|Cerdanyola del Vallès|Mollet del Vallès|Gavà|Esplugues de Llobregat|Sant Feliu de Llobregat|Vic|Igualada|Vilafranca del Penedès|Ripollet|Sant Adrià de Besòs|Montcada i Reixac|Sant Joan Despí|Barberà del Vallès|Sitges|Premià de Mar|Martorell|Sant Andreu de la Barca|Molins de Rei|Sant Just Desvern|Sant Quirze del Vallès|Capellades|Teià|Parets del Vallès|Abrera|Polinyà|Santa Perpètua de Mogoda|Castellbisbal|Sant Vicenç dels Horts|Berga|Lliçà d’Amunt|Caldes de Montbui',
    'Burgos': 'Burgos|Miranda de Ebro|Aranda de Duero',
    'Cáceres': 'Cáceres|Plasencia|Navalmoral de la Mata',
    'Cádiz': 'Cádiz|Jerez de la Frontera|Algeciras|San Fernando|El Puerto de Santa María|Chiclana de la Frontera|Sanlúcar de Barrameda|La Línea de la Concepción|Puerto Real|San Roque|Los Barrios|Rota',
    'Castelló/ Castellón': 'Castellón|Castellón de la Plana|Castelló de la Plana|Vila-real|Villarreal|Burriana|Borriana|Vinaròs|Benicarló|Onda|Almassora',
    'Ciudad Real': 'Ciudad Real|Puertollano|Tomelloso|Alcázar de San Juan|Valdepeñas|Manzanares',
    'Córdoba': 'Córdoba|Lucena|Puente Genil|Montilla',
    'A Coruña': 'A Coruña|La Coruña|Santiago de Compostela|Ferrol|Narón|Oleiros|Arteixo|Carballo|Culleredo',
    'Cuenca': 'Cuenca|Tarancón',
    'Girona': 'Girona|Gerona|Figueres|Blanes|Lloret de Mar|Olot|Salt|Palafrugell',
    'Granada': 'Granada|Motril|Armilla|Almuñécar|Baza',
    'Guadalajara': 'Guadalajara|Azuqueca de Henares|Cabanillas del Campo|Albalate de Zorita',
    'Gipuzkoa': 'Donostia-San Sebastián|Donostia|San Sebastián|Irún|Irun|Errenteria|Eibar|Zarautz|Mondragón|Arrasate|Arrasate/Mondragón|Hernani|Tolosa|Oñati|Azpeitia|Bergara|Beasain|Elgoibar',
    'Huelva': 'Huelva|Lepe|Almonte|Palos de la Frontera',
    'Huesca': 'Huesca|Monzón|Barbastro|Fraga|Jaca',
    'Jaén': 'Jaén|Linares|Andújar|Úbeda|Martos',
    'León': 'León|Ponferrada|San Andrés del Rabanedo|Astorga',
    'Lleida': 'Lleida|Lérida|Balaguer|Tàrrega|Mollerussa',
    'La Rioja': 'Logroño|Calahorra|Arnedo|Haro',
    'Lugo': 'Lugo|Monforte de Lemos|Viveiro|Vilalba',
    'Madrid': 'Madrid|Móstoles|Alcalá de Henares|Fuenlabrada|Leganés|Getafe|Alcorcón|Torrejón de Ardoz|Parla|Alcobendas|Las Rozas de Madrid|Las Rozas|San Sebastián de los Reyes|Pozuelo de Alarcón|Coslada|Rivas-Vaciamadrid|Valdemoro|Majadahonda|Collado Villalba|Aranjuez|Arganda del Rey|Boadilla del Monte|Pinto|Colmenar Viejo|Tres Cantos|San Fernando de Henares|Galapagar|Arroyomolinos|Villaviciosa de Odón|Navalcarnero|Ciempozuelos|Torrelodones|Paracuellos de Jarama|Mejorada del Campo|Algete|Humanes de Madrid|San Agustín del Guadalix|Velilla de San Antonio',
    'Málaga': 'Málaga|Marbella|Mijas|Fuengirola|Vélez-Málaga|Torremolinos|Benalmádena|Estepona|Rincón de la Victoria|Antequera|Alhaurín de la Torre|Ronda',
    'Murcia': 'Murcia|Cartagena|Lorca|Molina de Segura|Alcantarilla|Torre-Pacheco|Águilas|Cieza|Yecla|San Javier|Totana',
    'Navarra': 'Pamplona|Iruña|Pamplona/Iruña|Tudela|Barañáin|Estella|Tafalla|Noáin',
    'Ourense': 'Ourense|Orense|Verín|O Barco de Valdeorras',
    'Asturias': 'Oviedo|Gijón|Avilés|Siero|Langreo|Mieres|Castrillón|Llanera',
    'Palencia': 'Palencia|Venta de Baños|Aguilar de Campoo',
    'Las Palmas': 'Las Palmas de Gran Canaria|Telde|Santa Lucía de Tirajana|Arrecife|San Bartolomé de Tirajana|Puerto del Rosario|Arucas|Agüimes|Ingenio|Mogán|Teguise|Tías|La Oliva|Pájara',
    'Pontevedra': 'Pontevedra|Vigo|Vilagarcía de Arousa|Redondela|Cangas|Marín|O Porriño|Ponteareas|Lalín',
    'Salamanca': 'Salamanca|Béjar|Ciudad Rodrigo',
    'Santa Cruz de Tenerife': 'Santa Cruz de Tenerife|San Cristóbal de La Laguna|La Laguna|Arona|Adeje|La Orotava|Puerto de la Cruz|Granadilla de Abona|Los Realejos|Candelaria',
    'Cantabria': 'Santander|Torrelavega|Camargo|Castro-Urdiales|Piélagos|Reinosa|Laredo',
    'Segovia': 'Segovia|Cuéllar',
    'Sevilla': 'Sevilla|Dos Hermanas|Alcalá de Guadaíra|Utrera|Mairena del Aljarafe|Écija|La Rinconada|Los Palacios y Villafranca|Camas|Tomares|Lebrija|Carmona|Bormujos',
    'Soria': 'Soria|Almazán',
    'Tarragona': 'Tarragona|Reus|El Vendrell|Tortosa|Cambrils|Salou|Valls|Vila-seca|Amposta|Calafell',
    'Teruel': 'Teruel|Alcañiz',
    'Toledo': 'Toledo|Talavera de la Reina|Illescas|Seseña|Ocaña',
    'València/ Valencia': 'Valencia|València|Torrent|Gandia|Gandía|Paterna|Sagunto|Sagunt|Mislata|Alzira|Burjassot|Ontinyent|Aldaia|Manises|Xirivella|Alaquàs|Xàtiva|Sueca|Quart de Poblet|Algemesí|Catarroja|Almussafes|Ribarroja del Turia|Riba-roja de Túria|Cullera',
    'Valladolid': 'Valladolid|Laguna de Duero|Medina del Campo|Arroyo de la Encomienda',
    'Bizkaia': 'Bilbao|Bilbo|Barakaldo|Getxo|Portugalete|Santurtzi|Basauri|Leioa|Durango|Galdakao|Sestao|Erandio|Ermua|Zamudio|Derio|Amorebieta-Etxano|Mungia|Gernika-Lumo',
    'Zamora': 'Zamora|Benavente',
    'Zaragoza': 'Zaragoza|Calatayud|Utebo|Ejea de los Caballeros|Cuarte de Huerva',
    'Ceuta': 'Ceuta',
    'Melilla': 'Melilla',
  };
  // Zonas de LinkedIn que no son un municipio: solo se sabe la provincia.
  const AREAS = { 'Vallés Oriental': 'Barcelona', 'Vallés Occidental': 'Barcelona', 'Bajo Llobregat': 'Barcelona', 'Comarca de Avilés': 'Asturias' };

  window.ITSS_PROVINCES = Object.keys(PROVINCES); // en el orden del formulario, que es el de los códigos del INE

  const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '’').toLowerCase().trim();
  const TOWNS = {};
  Object.entries(PROVINCES).forEach(([p, list]) => list.split('|').forEach((m) => { TOWNS[key(m)] = p; }));
  const ZONES = {};
  Object.entries(AREAS).forEach(([a, p]) => { ZONES[key(a)] = p; });

  // «Madrid y alrededores» -> { province: 'Madrid', town: 'Madrid', approx: true }. Vacío si no se reconoce.
  window.itssPlace = (location) => {
    const none = { province: '', town: '', approx: false };
    const parts = String(location || '').replace(/\(.*?\)/g, '').split(',').map((s) => s.trim());
    if (parts.length > 1 && !/^(españa|spain)$/i.test(parts[parts.length - 1])) return none;
    const approx = /\s+y alrededores$/i.test(parts[0]);
    const name = parts[0].replace(/\s+y alrededores$/i, '');
    if (ZONES[key(name)]) return { province: ZONES[key(name)], town: '', approx: true };
    // LinkedIn escribe los nombres dobles con barra: «Valencia/València».
    const hit = [name, ...name.split('/')].map((n) => TOWNS[key(n)]).find(Boolean);
    return hit ? { province: hit, town: name, approx } : none;
  };

  // Actividad económica del formulario a partir del sector de LinkedIn (primer grupo de sectores.js).
  const ACTIVITY = {
    'Industria y fabricación': 'Industria',
    'Comercio': 'Comercio',
    'Transporte y logística': 'Transportes',
    'Otros sectores': 'Otros',
    'Energía y medio ambiente': 'Otros',
  };
  window.itssActivity = (sector) => {
    const s = String(sector || '').trim();
    if (!s) return '';
    const group = window.sectorGroups(s)[0];
    if (/^Agricultura|^Ganader/i.test(s)) return 'Agricultura';
    if (/^Construcción/i.test(s)) return 'Construcción';
    if (/^(Hostelería|Restauración|Servicios de alimentos y bebidas)/i.test(s)) return 'Hostelería';
    return ACTIVITY[group] || 'Servicios';
  };

  const cut = (s, n) => (s.length <= n ? s : s.slice(0, Math.max(0, n - 1)).trimEnd() + '…');
  window.itssField = (s) => cut(String(s || '').trim(), MAX_FIELD);

  const day = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).format(d);
  };

  // Descripción de los hechos, siempre en español y de 800 caracteres como máximo: si no cabe, se acorta el puesto.
  window.itssText = (j) => {
    const r = (j.reports || []).slice().sort((a, b) => (a.reported < b.reported ? -1 : 1))[0];
    const date = day(r ? r.reported : j.first);
    const build = (title) => [
      (date ? 'El ' + date + ' ' : '') + (j.company ? (date ? 'la' : 'La') + ' empresa ' + cut(j.company, 100) + ' tenía' : (date ? 'estaba' : 'Estaba')) +
        ' publicada en LinkedIn una oferta de empleo' + (title ? ' («' + title + '»' + (j.location ? ', ' + cut(j.location, 60) : '') + ')' : '') +
        ' sin indicar la retribución inicial: https://www.linkedin.com/jobs/view/' + j.id + '/',
      'El art. 5.g) de la Ley 3/2023, de Empleo (RDL 39/2026, en vigor desde el 19/11/2026), exige que las ofertas la incluyan. Puede ser infracción grave del art. 15.1 de la LISOS.',
      r ? 'Denunciada a LinkedIn: caso ' + r.case + '.' : '',
      j.pay_added ? 'El salario se añadió después de esa denuncia.' : '',
      j.archive ? 'Copia de la oferta: ' + SITE + 'archivo.html?id=' + j.id : '',
      'Solicito que se compruebe.',
    ].filter(Boolean).join('\n');
    const title = String(j.title || '').trim();
    const over = build(title).length - MAX_TEXT;
    return build(over > 0 ? cut(title, title.length - over) : title);
  };
  window.ITSS_MAX_TEXT = MAX_TEXT;
})();
