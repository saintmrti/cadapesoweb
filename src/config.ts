const appUrl = (import.meta.env.PUBLIC_APP_URL ?? 'https://app.cadapeso.mx').replace(/\/$/, '');

export const SITE = {
  name: 'Cada Peso',
  url: 'https://cadapeso.mx',
  title: 'Cada Peso · Anota tus gastos y ve cuánto te queda',
  description:
    'La app gratis para anotar tus gastos en dos toques y saber cuánto te queda de la quincena. Sin conectar tu banco.',
  contactEmail: 'hola@cadapeso.mx',
  manualPath: '/manual-cada-peso.pdf',
};

export const APP = {
  url: appUrl,
  register: `${appUrl}/register`,
  login: `${appUrl}/login`,
  mcp: `${appUrl}/api/mcp`,
  /** Opens the app already signed in to a sample account. The button stays hidden until this is set. */
  demo: import.meta.env.PUBLIC_DEMO_URL as string | undefined,
};

export const LEGAL: { label: string; href: string }[] = [];
