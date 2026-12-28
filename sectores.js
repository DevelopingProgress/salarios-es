// Sectores de la web. LinkedIn usa más de cien, muy detallados; aquí se agrupan en unos pocos generales.
// En data/ se guarda siempre el sector original de LinkedIn: para cambiar los grupos basta con editar este archivo.
(function () {
  // Grupo: [español, inglés, { sector de LinkedIn: su nombre en inglés }]
  const GROUPS = {
    tec: ['Tecnología y telecomunicaciones', 'Technology and telecoms', {
      'Desarrollo de software': 'Software Development',
      'Desarrollo de software personalizado de sistemas de TI': 'IT System Custom Software Development',
      'Infraestructura y análisis de datos': 'Data Infrastructure and Analytics',
      'Inteligencia Artificial': 'Artificial Intelligence',
      'Plataformas de comercio en internet': 'Internet Marketplace Platforms',
      'Seguridad de redes y sistemas informáticos': 'Computer and Network Security',
      'Servicios de datos de sistemas de TI': 'IT System Data Services',
      'Servicios de información': 'Information Services',
      'Servicios inalámbricos': 'Wireless Services',
      'Servicios y consultoría de TI': 'IT Services and IT Consulting',
      'Servicios y tecnologías de la información': 'Information Technology and Services',
      'Tecnología, información e internet': 'Technology, Information and Internet',
      'Tecnología, información y medios de comunicación': 'Technology, Information and Media',
      'Telecomunicaciones': 'Telecommunications',
      'Videojuegos': 'Computer Games',
    }],
    ind: ['Industria y fabricación', 'Industry and manufacturing', {
      'Alimentación y bebidas': 'Food and Beverages',
      'Fabricación de alimentos y bebidas': 'Food and Beverage Manufacturing',
      'Fabricación de artículos de deporte': 'Sporting Goods Manufacturing',
      'Fabricación de componentes aeroespaciales y de aviación': 'Aviation and Aerospace Component Manufacturing',
      'Fabricación de electrodomésticos y productos eléctricos y electrónicos': 'Appliances, Electrical, and Electronics Manufacturing',
      'Fabricación de equipos de comunicaciones': 'Communications Equipment Manufacturing',
      'Fabricación de equipos informáticos': 'Computer Hardware Manufacturing',
      'Fabricación de locomotoras y material ferroviario': 'Railroad Equipment Manufacturing',
      'Fabricación de maquinaria de automatización': 'Automation Machinery Manufacturing',
      'Fabricación de maquinaria industrial': 'Industrial Machinery Manufacturing',
      'Fabricación de ordenadores, periféricos y artículos electrónicos': 'Computers and Electronics Manufacturing',
      'Fabricación de productos de cuidado personal': 'Personal Care Product Manufacturing',
      'Fabricación de productos de defensa y espacio': 'Defense and Space Manufacturing',
      'Fabricación de productos de plástico': 'Plastics Manufacturing',
      'Fabricación de productos químicos': 'Chemical Manufacturing',
      'Fabricación de productos químicos básicos': 'Chemical Raw Materials Manufacturing',
      'Fabricación de robots': 'Robot Manufacturing',
      'Fabricación de semiconductores': 'Semiconductor Manufacturing',
      'Fabricación de semiconductores de energías renovables': 'Renewable Energy Semiconductor Manufacturing',
      'Fabricación de vehículos de motor': 'Motor Vehicle Manufacturing',
      'Industria manufacturera': 'Manufacturing',
      'Minería': 'Mining',
      'Semiconductores': 'Semiconductors',
    }],
    con: ['Construcción, ingeniería e inmobiliaria', 'Construction, engineering and real estate', {
      'Alquiler de bienes inmuebles no residenciales': 'Leasing Non-residential Real Estate',
      'Arquitectura y planificación': 'Architecture and Planning',
      'Bienes inmuebles': 'Real Estate',
      'Construcción': 'Construction',
      'Ingeniería civil': 'Civil Engineering',
      'Servicios de ingeniería': 'Engineering Services',
    }],
    emp: ['Consultoría y servicios a empresas', 'Consulting and business services', {
      'Consultoría y servicios a empresas': 'Business Consulting and Services',
      'Contabilidad': 'Accounting',
      'Despachos de abogados': 'Law Practice',
      'Oficinas ejecutivas': 'Executive Offices',
      'Seguridad e investigación': 'Security and Investigations',
      'Servicios administrativos y auxiliares': 'Administrative and Support Services',
      'Servicios de gestión estratégica': 'Strategic Management Services',
      'Servicios de instalaciones': 'Facilities Services',
      'Servicios profesionales': 'Professional Services',
    }],
    rrhh: ['Recursos humanos y selección', 'Human resources and recruiting', {
      'Dotación y selección de personal': 'Staffing and Recruiting',
      'Recursos humanos': 'Human Resources',
      'Servicios de contratación de directivos': 'Executive Search Services',
      'Servicios de recursos humanos': 'Human Resources Services',
    }],
    fin: ['Banca, finanzas y seguros', 'Banking, finance and insurance', {
      'Banca': 'Banking',
      'Gestión de inversiones': 'Investment Management',
      'Mercados de capitales': 'Capital Markets',
      'Seguros': 'Insurance',
      'Servicios financieros': 'Financial Services',
    }],
    sal: ['Salud y farmacia', 'Health and pharma', {
      'Fabricación de equipo médico': 'Medical Equipment Manufacturing',
      'Fabricación de productos farmacéuticos': 'Pharmaceutical Manufacturing',
      'Hospitales y atención sanitaria': 'Hospitals and Health Care',
      'Investigación biotecnológica': 'Biotechnology Research',
      'Médicos': 'Medical Practices',
      'Salud y servicios sociales': 'Health and Human Services',
      'Servicios veterinarios': 'Veterinary Services',
    }],
    inv: ['Ciencia e investigación', 'Science and research', {
      'Servicios de investigación': 'Research Services',
    }],
    ene: ['Energía y medio ambiente', 'Energy and environment', {
      'Petróleo y gas': 'Oil and Gas',
      'Servicios medioambientales': 'Environmental Services',
      'Servicios para energías renovables': 'Services for Renewable Energy',
      'Servicios públicos': 'Utilities',
      'Tecnología energética': 'Energy Technology',
      'Transmisión, control y distribución de energía eléctrica': 'Electric Power Transmission, Control, and Distribution',
    }],
    com: ['Comercio', 'Retail and wholesale', {
      'Comercio al por mayor': 'Wholesale',
      'Comercio al por mayor de electrodomésticos y productos eléctricos y electrónicos': 'Wholesale Appliances, Electrical, and Electronics',
      'Comercio al por mayor de equipos informáticos': 'Wholesale Computer Equipment',
      'Comercio al por mayor de químicos y productos derivados': 'Wholesale Chemical and Allied Products',
      'Comercio al por menor': 'Retail',
      'Comercio al por menor de artículos de lujo y joyería': 'Retail Luxury Goods and Jewelry',
      'Comercio al por menor de electrodomésticos, equipos eléctricos y electrónicos': 'Retail Appliances, Electrical, and Electronic Equipment',
      'Comercio al por menor de prendas de vestir y moda': 'Retail Apparel and Fashion',
    }],
    tra: ['Transporte y logística', 'Transport and logistics', {
      'Aeronáutica y aviación': 'Airlines and Aviation',
      'Depósito y almacenamiento': 'Warehousing and Storage',
      'Transporte terrestre de pasajeros': 'Ground Passenger Transportation',
      'Transporte terrestre en camión': 'Truck Transportation',
    }],
    hos: ['Hostelería, turismo y ocio', 'Hospitality, tourism and leisure', {
      'Casinos y centros de apuestas': 'Gambling Facilities and Casinos',
      'Espectáculos deportivos': 'Spectator Sports',
      'Hostelería': 'Hospitality',
      'Instalaciones recreativas': 'Recreational Facilities',
      'Proveedores de entretenimiento': 'Entertainment Providers',
      'Restauración': 'Restaurants',
      'Servicios de alimentos y bebidas': 'Food and Beverage Services',
      'Servicios de bienestar y mantenimiento físico': 'Wellness and Fitness Services',
      'Servicios de eventos': 'Events Services',
    }],
    mar: ['Marketing, medios y comunicación', 'Marketing, media and communications', {
      'Fotografía': 'Photography',
      'Producción y distribución audiovisual': 'Movies, Videos, and Sound',
      'Servicios de marketing': 'Marketing Services',
      'Servicios de publicidad': 'Advertising Services',
      'Servicios de relaciones públicas y comunicaciones': 'Public Relations and Communications Services',
    }],
    edu: ['Educación y formación', 'Education and training', {
      'Enseñanza superior': 'Higher Education',
      'Formación profesional y coaching': 'Professional Training and Coaching',
      'Gestión educativa': 'Education Management',
      'Programas de gestión educativa': 'Education Administration Programs',
      'Proveedores de e-learning': 'E-Learning Providers',
    }],
    pub: ['Sector público y ONG', 'Public sector and non-profits', {
      'Administración pública': 'Government Administration',
      'Asuntos exteriores': 'International Affairs',
      'Oficinas legislativas': 'Legislative Offices',
      'Organizaciones sin ánimo de lucro': 'Non-profit Organizations',
      'Protección civil': 'Public Safety',
      'Recaudación de fondos': 'Fundraising',
    }],
    otr: ['Otros sectores', 'Other sectors', {
      'Servicios al consumidor': 'Consumer Services',
    }],
  };
  // Sectores que todavía no están arriba: se elige el grupo por palabras, en este orden; si ninguna encaja, «Otros sectores».
  const HINTS = [
    ['rrhh', /recursos humanos|selección de personal|human resources|recruit|staffing/i],
    ['sal', /farmac|médic|sanita|salud|hospital|biotec|veterinar|pharma|medical|health/i],
    ['ene', /energ|petróleo|eléctrica|agua|residuos|medioambient|utilities|environment/i],
    ['tra', /transporte|logístic|almacen|aerolínea|marítim|ferrocarril|transport|logistic|freight/i],
    ['edu', /enseñanza|educa|formación|escuela|e-learning|school|training/i],
    ['com', /comercio|retail|wholesale/i],
    ['ind', /fabricación|industria|manufactur|agricultur|ganader|minería|mining|farming/i],
    ['fin', /banca|financ|segur(?:os|idad social)|inversi|capital|contable|banking|insurance|investment/i],
    ['tec', /software|informátic|datos|internet|tecnología|telecom|\bTI\b|technology|\bIT\b|computer/i],
    ['con', /construc|ingenier|inmueble|inmobil|arquitect|engineering|real estate|architect/i],
    ['mar', /marketing|publicidad|medios|audiovisual|prensa|edición|diseño|advertis|media|design/i],
    ['hos', /hotel|hostel|restaur|turis|viaj|ocio|deport|artes|museo|evento|entreten|hospitality|travel|sport/i],
    ['inv', /investigación|research/i],
    ['pub', /públic[ao]|gobierno|ánimo de lucro|militar|judicial|government|non-profit/i],
    ['emp', /consultor|servicios (?:jurídicos|profesionales|a empresas)|abogad|legal|consulting/i],
  ];

  const SECTORS = {}; // sector de LinkedIn -> { group, en }
  Object.entries(GROUPS).forEach(([group, g]) => Object.entries(g[2]).forEach(([es, en]) => { SECTORS[es] = { group, en }; }));
  const NAMES = Object.keys(SECTORS).sort((a, b) => b.length - a.length);
  // Una oferta puede tener varios: «A, B y C». Los nombres también llevan comas e «y», así que se buscan enteros.
  function split(s) {
    if (SECTORS[s]) return [SECTORS[s]];
    for (const name of NAMES) {
      const sep = s.startsWith(name) && s.slice(name.length).match(/^(?:, | [ye] )/);
      const rest = sep && split(s.slice(name.length + sep[0].length));
      if (rest) return [SECTORS[name], ...rest];
    }
    return null;
  }

  // Grupos generales de una oferta, sin repetir: [] si no tiene sector.
  window.sectorGroups = (s, english) => {
    const text = String(s || '').trim();
    if (!text) return [];
    const known = split(text);
    const hint = known ? null : HINTS.find(([, re]) => re.test(text));
    const groups = known ? known.map((x) => x.group) : [hint ? hint[0] : 'otr'];
    return [...new Set(groups)].map((g) => GROUPS[g][english ? 1 : 0]);
  };
  // Sector original de LinkedIn en inglés; si no se conoce, tal como llega.
  window.sectorEn = (s) => {
    const parts = split(String(s || '').trim());
    // Los nombres ya llevan comas y «and»: entre varios sectores se usa «·».
    return parts ? parts.map((x) => x.en).join(' · ') : s;
  };
})();
