const appUrl = (import.meta.env.PUBLIC_APP_URL ?? 'https://app.cadapeso.mx').replace(/\/$/, '');

export const SITE = {
  name: 'Cada Peso',
  url: 'https://cadapeso.mx',
  title: 'Cada Peso · Sabe cuánto te queda hasta tu próximo pago',
  description:
    'Anota tus gastos en dos toques y sabe en todo momento cuánto te queda hasta tu próximo pago. Gratis, sin conectar tu banco.',
  contactEmail: 'hola@cadapeso.mx',
  manualPath: '/manual-cada-peso.pdf',
};

export const APP = {
  url: appUrl,
  register: `${appUrl}/register`,
  login: `${appUrl}/login`,
  mcp: `${appUrl}/api/mcp`,
};

export const LEGAL: { label: string; href: string }[] = [];
