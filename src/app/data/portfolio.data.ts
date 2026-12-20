import type { Experience, NavigationItem, Project } from '../core/models/portfolio.model';

const t = (es: string, en = es) => ({ es, en });
const active = t('Funcional', 'Working application');
const developing = t('En desarrollo', 'In development');
const prototype = t('Prototipo', 'Prototype');

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { id: 'proyectos', label: t('Proyectos', 'Projects') },
  { id: 'experiencia', label: t('Experiencia', 'Experience') },
  { id: 'tecnologias', label: t('Tecnologías', 'Skills') },
  { id: 'contacto', label: t('Contacto', 'Contact') },
];

export const GITHUB = 'https://github.com/ErickMataTorres';
export const LINKEDIN = 'https://www.linkedin.com/in/erickmatatorres/';
export const EMAIL = 'AProgramador102@outlook.com';
export const RESUMES = {
  es: {
    visual: 'Erick-Mata-Torres-CV-Desarrollador-Software-ES.pdf',
    ats: 'Erick-Mata-Torres-CV-ATS-ES.pdf',
  },
  en: {
    visual: 'Erick-Mata-Torres-CV-Software-Developer-EN.pdf',
    ats: 'Erick-Mata-Torres-CV-ATS-EN.pdf',
  },
} as const;

export const PROJECTS: readonly Project[] = [
  {
    slug: 'aseguranza',
    title: t('Aseguranza'),
    status: active,
    example: 'certifications',
    intro: t(
      'Consulta qué personas están certificadas para cada proceso y qué vigencias requieren atención.',
      'Look up who is certified for each process and which certifications need attention.',
    ),
    problem: t(
      'Una persona puede estar certificada para un proceso y tener otro vencido. El estado debe calcularse por persona y proceso, incluso en equipos sin servidor.',
      'A person may be qualified for one process while another certification has expired. Each combination needs its own status, even on a PC without a server.',
    ),
    approach: t(
      'Separé las reglas de vigencia del acceso a datos. WinForms usa repositorios para SQL Server o SQLite. Agregué una vista previa a la importación de Excel, credenciales con fotografía, anulaciones y reportes PDF de vencimientos.',
      'I separated expiration rules from storage. The WinForms client uses SQL Server or SQLite repositories. I added Excel import previews, photo badges, revocations and PDF expiration reports.',
    ),
    technologies: ['C#', '.NET', 'WinForms', 'SQL Server', 'SQLite', 'WebView2'],
    categories: ['desktop', 'automation'],
    repository: 'Aseguranza',
  },
  {
    slug: 'ipd',
    title: t('Control de defectos IPD', 'IPD defect tracking'),
    status: active,
    example: 'index',
    intro: t(
      'Registro de defectos por línea con indicadores en tiempo real, permisos por usuario e historial de cambios.',
      'Production-line defect reports with live metrics, user permissions and an audit trail.',
    ),
    problem: t(
      'Al comparar líneas con volúmenes de producción distintos, el promedio simple de porcentajes distorsiona el resultado global.',
      'A simple average of percentages misrepresents the overall rate when lines produce different volumes.',
    ),
    approach: t(
      'Calculé el indicador a partir de los totales de defectos y producción. Implementé captura por turno, políticas de acceso por fila en PostgreSQL, una bitácora de cambios y actualizaciones en tiempo real con Supabase.',
      'I calculated the rate from total defects and total output. I implemented shift-level reporting, PostgreSQL row-level security, an audit log and live updates with Supabase.',
    ),
    technologies: ['Angular', 'TypeScript', 'PostgreSQL', 'Supabase', 'Realtime', 'RLS'],
    categories: ['web', 'automation'],
    repository: 'ipd-quality-control',
  },
  {
    slug: 'partaudit',
    title: t('PartAudit'),
    status: developing,
    example: 'permissions',
    intro: t(
      'Aplicación para planear auditorías de piezas y comparar cada unidad con su plano de ingeniería.',
      'An application for planning part audits and checking individual units against engineering drawings.',
    ),
    problem: t(
      'Las revisiones mensuales requieren distinguir quién puede registrar una inspección, consultar evidencia o administrar cuentas.',
      'Monthly inspections need clear boundaries between people who record checks, review evidence and manage accounts.',
    ),
    approach: t(
      'Diseñé un esquema de 22 tablas y políticas de acceso por fila. Implementé el registro, la aprobación y la desactivación de cuentas con historial de cambios. La captura de auditorías sigue en desarrollo.',
      'I designed a 22-table schema with row-level security. I implemented sign-up, account approval and deactivation with change history. Audit entry is still in development.',
    ),
    technologies: ['Angular', 'PostgreSQL', 'Supabase', 'TypeScript', 'Vitest'],
    categories: ['web'],
  },
  {
    slug: 'movietracker',
    title: t('MovieTracker'),
    status: t('MVP funcional', 'Working MVP'),
    example: 'movies',
    intro: t(
      'Biblioteca personal de películas con búsqueda, filtros, favoritos y seguimiento de lo que falta por ver.',
      'A movie library with search, filters, favorites and a watchlist.',
    ),
    problem: t(
      'Cuando alguien escribe rápido, una petición anterior puede terminar después de la última y mostrar resultados incorrectos.',
      'When someone types quickly, an earlier request can finish last and overwrite the newest results.',
    ),
    approach: t(
      'Conecté Angular a una API en Hono con Bun y SQLite. La búsqueda espera una pausa al escribir y cancela solicitudes obsoletas. La integración superó 124 pruebas automatizadas, 65 de backend y 59 de frontend.',
      'I connected Angular to a Hono API running on Bun with SQLite. Search waits for a typing pause and cancels stale requests. The integration passed 124 automated tests across the backend (65) and frontend (59).',
    ),
    technologies: ['Angular', 'Hono', 'Bun', 'Drizzle ORM', 'SQLite', 'Vitest'],
    categories: ['web'],
  },
  {
    slug: 'liberaciones',
    title: t('Liberaciones y hallazgos', 'Inspection sign-offs'),
    status: t('Prototipo web local', 'Local web prototype'),
    intro: t(
      'Migración de una herramienta de Excel y Access a una aplicación web que funciona sin conexión.',
      'Moving a tool from Excel and Access to a web application that works offline.',
    ),
    problem: t(
      'Cada punto de inspección tiene una tolerancia. Si una medida queda fuera del intervalo, el equipo necesita localizar el hallazgo y seguir su corrección.',
      'Each inspection point has its own tolerance. If a measurement falls outside that range, the team needs to locate the issue and track the correction.',
    ),
    approach: t(
      'En VBA vinculé las mediciones con puntos del plano. En el prototipo web implementé importación selectiva, equivalencias entre catálogos y una vista previa para revisar cambios por lote antes de guardarlos en IndexedDB.',
      'In VBA I linked measurements to drawing locations. In the web prototype I added selective imports, catalog mapping and a preview of batch changes before saving to IndexedDB.',
    ),
    technologies: ['Excel VBA', 'Access', 'JavaScript', 'IndexedDB'],
    categories: ['web', 'automation'],
  },
  {
    slug: 'skillquest',
    title: t('SkillQuest'),
    status: active,
    intro: t(
      'Ocho minijuegos bilingües para practicar la detección de defectos y el orden de los procesos desde el celular.',
      'Eight bilingual mini-games for practicing defect detection and process sequencing on a phone.',
    ),
    problem: t(
      'En una actividad de capacitación breve, crear cuentas y explicar controles complejos deja poco tiempo para jugar.',
      'Account setup and complex controls leave little time for play in a short training session.',
    ),
    approach: t(
      'Creé una aplicación sin registro con juegos de memoria, inspección visual, palabras y preguntas rápidas. Adapté los controles a pantallas táctiles y añadí puntuaciones y traducciones al inglés.',
      'I built a sign-up-free application with memory games, visual inspection, word puzzles and timed quizzes. I added touch controls, scoring and English translations.',
    ),
    technologies: ['Angular', 'TypeScript', 'Tailwind CSS', 'Vitest'],
    categories: ['web', 'mobile'],
  },
  {
    slug: 'revision-3d',
    title: t('Inspección de arneses 3D', '3D harness inspection'),
    status: prototype,
    intro: t(
      'Simulador web para explorar un arnés, cambiar componentes y registrar defectos de ejemplo.',
      'A web simulator for exploring a wiring harness, changing components and recording sample defects.',
    ),
    problem: t(
      'En una imagen fija es difícil estudiar la orientación de un conector y su posición respecto a las ramas del arnés.',
      'A still image makes it difficult to study the orientation of a connector relative to the harness branches.',
    ),
    approach: t(
      'El prototipo permite girar y acercar el modelo, separar piezas y exportar resultados. La geometría es ilustrativa y no sirve para validar dimensiones de producción.',
      'The prototype supports rotation, zoom, an exploded view and result exports. Its illustrative geometry is unsuitable for production measurements.',
    ),
    technologies: ['JavaScript', 'Three.js', 'HTML', 'WebGL'],
    categories: ['web'],
  },
  {
    slug: 'maxsoft',
    title: t('MaxSoft México'),
    status: active,
    repository: 'MaxSoftNew',
    intro: t(
      'Catálogo de ocho diseños web para negocios de distintos giros.',
      'A catalog of eight website designs for different industries.',
    ),
    problem: t(
      'Una clínica necesita presentar consultas, mientras que un restaurante necesita destacar su menú.',
      'A clinic needs to present appointment options while a restaurant needs to showcase its menu.',
    ),
    approach: t(
      'Como cofundador, trabajé en el sitio y en ocho plantillas adaptables, entre ellas una clínica, un restaurante, un gimnasio y una inmobiliaria.',
      'As co-founder I worked on the site and eight responsive templates, including designs for a clinic, restaurant, gym and real estate agency.',
    ),
    technologies: ['HTML', 'CSS', 'JavaScript'],
    categories: ['web'],
  },
  {
    slug: 'eventos',
    title: t('Eventos académicos', 'Academic events'),
    status: active,
    repository: 'Talleres',
    intro: t(
      'Inscripción, asistencia y emisión de constancias para congresos y talleres.',
      'Registration, attendance and certificates for conferences and workshops.',
    ),
    problem: t(
      'Generar constancias manualmente obligaba a consultar y transcribir los mismos datos de los participantes.',
      'Creating certificates manually required staff to copy the same registration data repeatedly.',
    ),
    approach: t(
      'Desarrollé módulos para administrar talleres, profesores y participantes. Automaticé las constancias en PDF y los reportes en Excel a partir de los registros de asistencia.',
      'I built modules for workshops, instructors and participants. I automated PDF certificates and Excel reports using attendance records.',
    ),
    technologies: ['C#', 'ASP.NET', 'SQL Server', 'JavaScript'],
    categories: ['web', 'automation'],
  },
  {
    slug: 'pos',
    title: t('Inventario y punto de venta', 'Inventory and point of sale'),
    status: active,
    intro: t(
      'Control de productos, almacenes y movimientos en una aplicación de escritorio.',
      'A desktop application for products, warehouses and stock movements.',
    ),
    problem: t(
      'El personal necesita distinguir existencias y movimientos por almacén.',
      'Staff need to distinguish stock and movements by warehouse.',
    ),
    approach: t(
      'Implementé catálogos de productos, entradas y salidas, permisos de usuario y reportes con WinForms y SQL Server.',
      'I implemented product catalogs, stock movements, user permissions and reports using WinForms and SQL Server.',
    ),
    technologies: ['C#', 'WinForms', 'SQL Server'],
    categories: ['desktop'],
  },
  {
    slug: 'tesoreria',
    title: t('Tesorería comunitaria', 'Community treasury'),
    status: active,
    repository: 'WindowsTesoreria',
    intro: t(
      'Registro de ingresos y egresos en versiones de escritorio y web.',
      'Income and expense tracking for desktop and web.',
    ),
    problem: t(
      'Para revisar movimientos era necesario distinguir el tipo de operación y controlar quién podía registrarla.',
      'Reviewing transactions required identifying their type and limiting who could record them.',
    ),
    approach: t(
      'Desarrollé consultas de movimientos, clasificación de ingresos y egresos y control de acceso por usuario.',
      'I built transaction history, income and expense categories and user access controls.',
    ),
    technologies: ['C#', 'ASP.NET', 'SQL Server', 'WinForms'],
    categories: ['desktop', 'web'],
  },
  {
    slug: 'ecoride',
    title: t('EcoRide'),
    status: prototype,
    repository: 'EcoRide',
    intro: t(
      'Control de rentas de scooters eléctricos, disponibilidad y formas de pago.',
      'Electric scooter rentals, availability and payment methods.',
    ),
    problem: t(
      'Un negocio de renta necesita saber qué unidades están disponibles y cuándo termina cada servicio.',
      'A rental business needs to see which scooters are available and when each rental ends.',
    ),
    approach: t(
      'Desarrollé una versión web en C# con controladores para rentas, usuarios, scooters y formas de pago. También exploré una versión móvil con almacenamiento local.',
      'I built a C# web version with controllers for rentals, users, scooters and payment methods. I also explored a mobile version with local storage.',
    ),
    technologies: ['C#', 'ASP.NET Core', '.NET MAUI', 'SQLite'],
    categories: ['mobile', 'web'],
  },
  {
    slug: 'gyms',
    title: t('Gestión de gimnasio', 'Gym management'),
    status: prototype,
    repository: 'GYMS',
    intro: t(
      'Registro de socios, suscripciones, compras y asistencia.',
      'Member registration, subscriptions, purchases and attendance.',
    ),
    problem: t(
      'Una suscripción y una visita son eventos distintos en el historial del socio.',
      'A membership and a visit are distinct events in a member’s history.',
    ),
    approach: t(
      'Organicé los flujos de registro, suscripción, compra y asistencia en controladores separados de una aplicación MVC.',
      'I organized registration, subscription, purchase and attendance workflows into separate MVC controllers.',
    ),
    technologies: ['C#', 'ASP.NET MVC', 'JavaScript'],
    categories: ['web'],
  },
  {
    slug: 'toolcontrol',
    title: t('ToolControl'),
    status: t('Diseño funcional', 'Requirements design'),
    intro: t(
      'Propuesta para identificar herramientas por QR y dar seguimiento a préstamos y revisiones.',
      'A proposal to identify tools by QR code and track loans and inspections.',
    ),
    problem: t(
      'Cuando se entrega un juego de herramientas, cada pieza puede tener un historial de revisiones distinto.',
      'Each tool within a checked-out set may have a different inspection history.',
    ),
    approach: t(
      'Definí requisitos para identificar juegos y piezas, asociarlos a un responsable y programar revisiones. Angular y Supabase son las tecnologías propuestas.',
      'I defined requirements for tracking sets and individual tools, assigning responsibility and scheduling inspections. Angular and Supabase are the proposed technologies.',
    ),
    technologies: ['Angular', 'Supabase', 'PostgreSQL'],
    categories: ['web', 'automation'],
  },
];

export const EXPERIENCES: readonly Experience[] = [
  {
    company: t('Contec'),
    period: t('Oct 2026 – actualidad', 'Oct 2026 – present'),
    title: t('Supervisor Administrativo de Aseguranza', 'Administrative Supervisor, Quality Assurance'),
    summary: t(
      'Desde mi ascenso en octubre, desarrollo software interno a partir de las necesidades de los equipos de planta. Busco reducir el tiempo de captura, el trabajo manual y los costos de operación. Por ejemplo, creé una herramienta en Excel VBA que ubica medidas fuera de tolerancia por estación. Ahora desarrollo su versión web sin conexión.',
      'Since my October promotion, I have been responsible for building internal software for plant teams. My goal is to reduce data entry time, manual work and operating costs. For example, I built an Excel VBA tool to flag out-of-tolerance measurements by workstation. I am now developing an offline web version.',
    ),
    progression: [
      { date: t('Ago 2025', 'Aug 2025'), role: t('Inspector de Calidad', 'Quality Inspector') },
      { date: t('Oct 2025'), role: t('Técnico de Aseguranza', 'Quality Assurance Technician') },
      { date: t('May 2026'), role: t('Supervisor de Aseguranza', 'Quality Assurance Supervisor') },
      {
        date: t('Oct 2026'),
        role: t(
          'Supervisor Administrativo de Aseguranza',
          'Administrative Supervisor, Quality Assurance',
        ),
      },
    ],
  },
  {
    company: t('MaxSoft México'),
    period: t('Dic 2025 – actualidad', 'Dec 2025 – present'),
    title: t('Cofundador y desarrollador Full Stack', 'Co-founder and Full Stack Developer'),
    summary: t(
      'Diseño sitios y automatizaciones para pequeños negocios. Desarrollé un catálogo de ocho plantillas que adapta el contenido y la navegación a cada giro.',
      'I design websites and automation tools for small businesses. I built a catalog of eight templates with industry-specific content and navigation.',
    ),
  },
  {
    company: t('Proyectos independientes', 'Independent projects'),
    period: t('2018 – actualidad', '2018 – present'),
    title: t('Desarrollador Full Stack', 'Full Stack Developer'),
    summary: t(
      'Desarrollo aplicaciones web y de escritorio. He trabajado con APIs REST, permisos por rol, reportes e importaciones de datos para inventarios, tesorería y control de calidad.',
      'I build web and desktop applications. I have implemented REST APIs, role-based access, reports and data imports for inventory, treasury and quality management.',
    ),
  },
  {
    company: t('Universidad Autónoma de Occidente'),
    period: t('2018 – 2020'),
    title: t('Desarrollador web', 'Web Developer'),
    summary: t(
      'De 2019 a 2020 desarrollé módulos para eventos académicos y automaticé la generación de constancias PDF y reportes Excel con ASP.NET y SQL Server.',
      'From 2019 to 2020 I built academic event modules and automated PDF certificates and Excel reports with ASP.NET and SQL Server.',
    ),
    previous: t(
      'En 2018 trabajé en mantenimiento de equipos y soporte técnico.',
      'In 2018 I worked in computer maintenance and technical support.',
    ),
  },
];

export const SKILL_GROUPS = [
  {
    title: t('Backend y APIs', 'Backend and APIs'),
    items: ['C#', '.NET', 'ASP.NET Core', 'Entity Framework', 'REST', 'Hono', 'Bun'],
  },
  {
    title: t('Frontend'),
    items: [
      'Angular',
      'TypeScript',
      'RxJS',
      'JavaScript',
      'React',
      'Angular Material',
      'Tailwind CSS',
      'SCSS',
    ],
  },
  {
    title: t('Datos', 'Data'),
    items: ['SQL Server', 'PostgreSQL', 'SQLite', 'Supabase', 'Azure SQL', 'IndexedDB'],
  },
  {
    title: t('Escritorio y automatización', 'Desktop and automation'),
    items: ['WinForms', 'WPF', '.NET MAUI', 'WebView2', 'Excel VBA'],
  },
  {
    title: t('Pruebas y entrega', 'Testing and delivery'),
    items: ['Vitest', 'Git', 'GitHub', 'Netlify', 'Vercel', 'Swagger / OpenAPI'],
  },
];
