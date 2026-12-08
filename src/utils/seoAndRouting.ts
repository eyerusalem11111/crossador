import { TutoringJob, ActiveView } from '../types';

export const CANONICAL_BASE_URL = 'https://adortutorial.com';

export const DEFAULT_SEO_METADATA = {
  metadataBase: CANONICAL_BASE_URL,
  title: {
    default: "Ador Tutorial Center | Ethiopia's Leading 1-on-1 Academic Tutoring Platform",
    template: '%s | Ador Tutorial Center',
  },
  description:
    'Premier 1-on-1 home and online academic tutoring across Ethiopia from KG to University. Expert certified tutors for national and international Cambridge IGCSE, A-Levels, and IB programs.',
  keywords: [
    'Ador Tutorial Center',
    'tutor',
    'study',
    'home tutor Addis Ababa',
    'online tutoring Ethiopia',
    'IGCSE tutor Ethiopia',
    'home tutoring Addis Ababa',
    'private tutor Ethiopia',
    '1-on-1 tutor',
    'IGCSE tutor Addis',
    'national exam preparation Ethiopia',
    'KG to university tutoring',
  ],
  openGraph: {
    title: 'Ador Tutorial Center — Excellence in 1-on-1 Academic Tutoring',
    description:
      'Connect with certified, background-checked senior educators across Ethiopia for personalized student success.',
    url: CANONICAL_BASE_URL,
    siteName: 'Ador Tutorial Center',
    locale: 'en_US',
    type: 'website',
  },
};

const KNOWN_JOB_SLUGS: Record<string, string> = {
  'job-101': 'grade-12-physics-chemistry-bole-atlas',
  'job-102': 'grade-8-ministry-exam-math-cmc-michael',
  'job-103': 'cambridge-igcse-math-old-airport',
  'job-104': 'elementary-foundation-math-amharic-kazanchis',
};

export function getJobCanonicalSlug(job: TutoringJob): string {
  if (KNOWN_JOB_SLUGS[job.id]) {
    return KNOWN_JOB_SLUGS[job.id];
  }
  const combined = `${job.title} ${job.location}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return combined.slice(0, 64) || job.id;
}

export function getJobCanonicalPath(job: TutoringJob): string {
  return `/jobs/${getJobCanonicalSlug(job)}`;
}

export function findJobByRouteParam(jobs: TutoringJob[], param: string): TutoringJob | undefined {
  const clean = decodeURIComponent(param || '').trim().toLowerCase();
  if (!clean) return undefined;

  return jobs.find((j) => {
    if (j.id.toLowerCase() === clean) return true;
    const slug = getJobCanonicalSlug(j).toLowerCase();
    return slug === clean || slug.includes(clean) || clean.includes(slug);
  });
}

export function getWordPressBasePath(): string {
  if (typeof window === 'undefined') return '';
  try {
    const wpSiteUrl = (window as any).ADOR_WP_CONFIG?.siteUrl;
    if (wpSiteUrl && typeof wpSiteUrl === 'string') {
      const parsed = new URL(wpSiteUrl, window.location.origin);
      const basePath = parsed.pathname.replace(/\/+$/, '');
      if (basePath && basePath !== '/') {
        return basePath;
      }
    }
  } catch {
    // ignore URL parse error
  }
  return '';
}

export function resolveSitePath(targetPath: string): string {
  const cleanTarget = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const basePath = getWordPressBasePath();
  if (!basePath) return cleanTarget;
  if (cleanTarget === '/') return `${basePath}/`;
  if (cleanTarget.startsWith(`${basePath}/`)) return cleanTarget;
  return `${basePath}${cleanTarget}`;
}

export const SECTION_PARAM_MAP: Record<string, string> = {
  home: 'home',
  hero: 'home',
  services: 'services',
  'specialized-services': 'services',
  'educational-levels': 'educational-levels',
  levels: 'educational-levels',
  'mission-vision': 'mission-vision',
  mission: 'mission-vision',
  about: 'about-us',
  'about-us': 'about-us',
  jobs: 'jobs',
  careers: 'jobs',
  register: 'register',
  'registration-intake': 'register',
  faq: 'faq',
  testimonials: 'testimonials',
  contact: 'contact',
};

export const DOM_ID_TO_SECTION_PARAM: Record<string, string> = {
  home: 'home',
  services: 'specialized-services',
  'educational-levels': 'educational-levels',
  'mission-vision': 'mission-vision',
  'about-us': 'about',
  jobs: 'jobs',
  register: 'registration-intake',
  faq: 'faq',
  testimonials: 'testimonials',
  contact: 'contact',
};

export const SERVICE_ID_TO_SLUG: Record<string, string> = {
  curriculum: 'curriculum',
  exam_prep: 'exam-prep',
  'exam-prep': 'exam-prep',
  digital: 'digital',
  languages: 'languages',
  special_needs: 'special-needs',
  'special-needs': 'special-needs',
  spiritual: 'spiritual',
  arts: 'arts',
  psychological: 'psychological',
};

export const SERVICE_SLUG_TO_ID: Record<string, string> = {
  curriculum: 'curriculum',
  'exam-prep': 'exam_prep',
  exam_prep: 'exam_prep',
  digital: 'digital',
  languages: 'languages',
  'special-needs': 'special_needs',
  special_needs: 'special_needs',
  spiritual: 'spiritual',
  arts: 'arts',
  psychological: 'psychological',
};

export type AdminDeskTab =
  | 'parent_desk'
  | 'tutor_desk'
  | 'parent_requests'
  | 'resigned_tutors'
  | 'payments'
  | 'membership'
  | 'service fees'
  | 'reports'
  | 'daily_reports'
  | 'inquiries'
  | 'jobs'
  | 'payouts'
  | 'roles';

export type ParentDeskTab = 'payments' | 'reports' | 'request_tutor' | 'support';

export type TutorDeskTab =
  | 'jobs'
  | 'daily-attendance'
  | 'submit-report'
  | 'history'
  | 'payouts'
  | 'resignation';

export const ADMIN_DESK_TO_SLUG: Record<AdminDeskTab, string> = {
  parent_desk: 'registered-parents',
  tutor_desk: 'registered-tutors',
  parent_requests: 'parent-tutor-requests',
  resigned_tutors: 'tutor-resign-desk',
  payments: 'parent-tuition-payments',
  membership: 'tutor-memberships',
  'service fees': 'tutor-placement-payment',
  reports: 'monthly-academic-reports',
  daily_reports: 'daily-reports',
  inquiries: 'parent-queries',
  jobs: 'job-board-openings',
  payouts: 'send-tutor-payouts',
  roles: 'sub-admin-permissions',
};

export const PARENT_DESK_TO_SLUG: Record<ParentDeskTab, string> = {
  payments: 'submit-tuition-receipt',
  reports: 'student-monthly-reports',
  request_tutor: 'request-custom-tutor',
  support: 'inquiries-guidance',
};

export const TUTOR_DESK_TO_SLUG: Record<TutorDeskTab, string> = {
  jobs: 'available-tutoring-jobs',
  'daily-attendance': 'daily-attendance-submission',
  'submit-report': 'submit-monthly-report',
  history: 'report-history',
  payouts: 'monthly-payout-receipts',
  resignation: 'tutor-resign-desk',
};

export function resolveAdminTabFromParam(param?: string | null): AdminDeskTab | undefined {
  const clean = (param || '').trim().toLowerCase();
  if (!clean) return undefined;
  for (const [tab, slug] of Object.entries(ADMIN_DESK_TO_SLUG) as Array<[AdminDeskTab, string]>) {
    if (tab.toLowerCase() === clean || slug.toLowerCase() === clean) return tab;
  }
  const aliases: Record<string, AdminDeskTab> = {
    'registered-parent-desk': 'parent_desk',
    'registered-tutor-desk': 'tutor_desk',
    'service-fees': 'service fees',
    'placement-fees': 'service fees',
    'tutor-resignation': 'resigned_tutors',
    resignations: 'resigned_tutors',
    'sub-admins': 'roles',
    subadmins: 'roles',
  };
  return aliases[clean];
}

export function resolveParentTabFromParam(param?: string | null): ParentDeskTab | undefined {
  const clean = (param || '').trim().toLowerCase();
  if (!clean) return undefined;
  for (const [tab, slug] of Object.entries(PARENT_DESK_TO_SLUG) as Array<[ParentDeskTab, string]>) {
    if (tab.toLowerCase() === clean || slug.toLowerCase() === clean) return tab;
  }
  const aliases: Record<string, ParentDeskTab> = {
    'tuition-payments': 'payments',
    'tuition-receipt': 'payments',
    'monthly-reports': 'reports',
    'request-tutor': 'request_tutor',
    'inquiries-and-guidance': 'support',
  };
  return aliases[clean];
}

export function resolveTutorTabFromParam(param?: string | null): TutorDeskTab | undefined {
  const clean = (param || '').trim().toLowerCase();
  if (!clean) return undefined;
  for (const [tab, slug] of Object.entries(TUTOR_DESK_TO_SLUG) as Array<[TutorDeskTab, string]>) {
    if (tab.toLowerCase() === clean || slug.toLowerCase() === clean) return tab;
  }
  const aliases: Record<string, TutorDeskTab> = {
    'job-board': 'jobs',
    'daily-attendance': 'daily-attendance',
    'submit-monthly-report': 'submit-report',
    'report-history': 'history',
    'monthly-payouts': 'payouts',
    'resign-desk': 'resignation',
  };
  return aliases[clean];
}

export function normalizeSectionToDomId(param?: string | null): string | undefined {
  const clean = (param || '').trim().toLowerCase().replace(/^#/, '');
  if (!clean) return undefined;
  return SECTION_PARAM_MAP[clean] || clean;
}

export function getServiceSlug(serviceIdOrSlug: string): string {
  const clean = (serviceIdOrSlug || '').trim().toLowerCase();
  return SERVICE_ID_TO_SLUG[clean] || clean;
}

export function resolveServiceIdFromSlug(serviceSlugOrId?: string | null): string | undefined {
  const clean = (serviceSlugOrId || '').trim().toLowerCase();
  if (!clean) return undefined;
  return SERVICE_SLUG_TO_ID[clean] || SERVICE_SLUG_TO_ID[clean.replace(/_/g, '-')];
}

export interface DeepLinkParams {
  section?: string;
  service?: string;
  job?: string;
  dashboard?: 'admin' | 'parent' | 'tutor';
  desk?: string;
}

export function buildDeepLinkRelativePath(params: DeepLinkParams): string {
  const rootPath = resolveSitePath('/');
  const query = new URLSearchParams();
  if (params.dashboard) {
    query.set('dashboard', params.dashboard);
    if (params.desk) {
      query.set('desk', params.desk);
    }
  } else if (params.job) {
    query.set('job', params.job);
  } else if (params.service) {
    query.set('service', getServiceSlug(params.service));
  } else if (params.section) {
    const domId = normalizeSectionToDomId(params.section) || params.section;
    const canonicalSectionSlug = DOM_ID_TO_SECTION_PARAM[domId] || params.section;
    if (canonicalSectionSlug !== 'home') {
      query.set('section', canonicalSectionSlug);
    }
  }
  const qs = query.toString();
  return qs ? `${rootPath}?${qs}` : rootPath;
}

export function buildDeepLinkUrl(params: DeepLinkParams): string {
  const rel = buildDeepLinkRelativePath(params);
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : CANONICAL_BASE_URL;
  return `${origin}${rel}`;
}

export function pushDeepLinkState(params: DeepLinkParams, replace = false): string {
  const rel = buildDeepLinkRelativePath(params);
  if (typeof window !== 'undefined' && window.history) {
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== rel) {
      if (replace) {
        window.history.replaceState(params, '', rel);
      } else {
        window.history.pushState(params, '', rel);
      }
    }
  }
  return buildDeepLinkUrl(params);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
  return false;
}

export interface ParsedDeepRoute {
  view: ActiveView;
  sectionId?: string;
  sectionSlug?: string;
  serviceSlug?: string;
  deskSlug?: string;
  jobSlugOrId?: string;
  modal?: 'register-parent' | 'register-tutor';
  canonicalPath: string;
}

export function parseDeepRoute(pathname: string, hash: string, search = ''): ParsedDeepRoute {
  const effectiveSearch =
    search || (typeof window !== 'undefined' ? window.location.search : '');
  const searchParams = new URLSearchParams(effectiveSearch);
  const queryDashboard = (searchParams.get('dashboard') || searchParams.get('role') || '').trim().toLowerCase();
  const queryDesk = (searchParams.get('desk') || '').trim().toLowerCase();
  const queryJob = (searchParams.get('job') || '').trim();
  const queryService = (searchParams.get('service') || '').trim().toLowerCase();
  const querySection = (searchParams.get('section') || '').trim().toLowerCase();

  if (queryDashboard === 'admin' || queryDashboard === 'parent' || queryDashboard === 'tutor') {
    return {
      view: queryDashboard,
      deskSlug: queryDesk || undefined,
      jobSlugOrId: queryJob || undefined,
      canonicalPath: `/dashboard/${queryDashboard}`,
    };
  }

  if (queryJob) {
    return {
      view: 'website',
      sectionId: 'jobs',
      jobSlugOrId: queryJob,
      canonicalPath: `/?job=${encodeURIComponent(queryJob)}`,
    };
  }

  if (queryService) {
    const normalizedSlug = getServiceSlug(queryService);
    return {
      view: 'website',
      sectionId: 'services',
      serviceSlug: normalizedSlug,
      canonicalPath: `/?service=${encodeURIComponent(normalizedSlug)}`,
    };
  }

  if (querySection) {
    const mappedDomId = normalizeSectionToDomId(querySection);
    return {
      view: 'website',
      sectionId: mappedDomId,
      sectionSlug: querySection,
      canonicalPath: mappedDomId === 'home' ? '/' : `/?section=${encodeURIComponent(querySection)}`,
    };
  }

  let cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const basePath = getWordPressBasePath();
  if (basePath && cleanPath.startsWith(basePath)) {
    cleanPath = cleanPath.slice(basePath.length) || '/';
  }
  const cleanHash = (hash || '').replace(/^#/, '').toLowerCase();
  const wpInitialView =
    typeof window !== 'undefined' ? String((window as any).ADOR_WP_CONFIG?.initialView || '').toLowerCase() : '';

  if (
    cleanPath === '/dashboard/parent' ||
    cleanPath.endsWith('/dashboard/parent') ||
    cleanPath === '/parent-portal' ||
    cleanPath.endsWith('/parent-portal') ||
    cleanHash === 'parent' ||
    cleanHash === 'dashboard/parent' ||
    wpInitialView === 'parent'
  ) {
    return { view: 'parent', deskSlug: queryDesk || undefined, canonicalPath: '/dashboard/parent' };
  }
  if (
    cleanPath === '/dashboard/tutor' ||
    cleanPath.endsWith('/dashboard/tutor') ||
    cleanPath === '/tutor-portal' ||
    cleanPath.endsWith('/tutor-portal') ||
    cleanHash === 'tutor' ||
    cleanHash === 'dashboard/tutor' ||
    wpInitialView === 'tutor'
  ) {
    return { view: 'tutor', deskSlug: queryDesk || undefined, canonicalPath: '/dashboard/tutor' };
  }
  if (
    cleanPath === '/dashboard/admin' ||
    cleanPath.endsWith('/dashboard/admin') ||
    cleanPath === '/admin-portal' ||
    cleanPath.endsWith('/admin-portal') ||
    cleanHash === 'admin' ||
    cleanHash === 'dashboard/admin' ||
    wpInitialView === 'admin'
  ) {
    return { view: 'admin', deskSlug: queryDesk || undefined, canonicalPath: '/dashboard/admin' };
  }
  if (cleanPath === '/home-tutors-addis-ababa' || cleanPath.endsWith('/home-tutors-addis-ababa')) {
    return { view: 'website', sectionId: 'city-addis', canonicalPath: '/home-tutors-addis-ababa' };
  }
  if (cleanPath === '/home-tutors-adama' || cleanPath.endsWith('/home-tutors-adama')) {
    return { view: 'website', sectionId: 'city-adama', canonicalPath: '/home-tutors-adama' };
  }
  if (cleanPath === '/home-tutors-hawassa' || cleanPath.endsWith('/home-tutors-hawassa')) {
    return { view: 'website', sectionId: 'city-hawassa', canonicalPath: '/home-tutors-hawassa' };
  }
  if (cleanPath === '/home-tutors-bishoftu' || cleanPath.endsWith('/home-tutors-bishoftu')) {
    return { view: 'website', sectionId: 'city-bishoftu', canonicalPath: '/home-tutors-bishoftu' };
  }
  if (cleanPath === '/home-tutors-bahir-dar' || cleanPath.endsWith('/home-tutors-bahir-dar')) {
    return { view: 'website', sectionId: 'city-bahirdar', canonicalPath: '/home-tutors-bahir-dar' };
  }
  if (cleanPath === '/home-tutors-dire-dawa' || cleanPath.endsWith('/home-tutors-dire-dawa')) {
    return { view: 'website', sectionId: 'city-diredawa', canonicalPath: '/home-tutors-dire-dawa' };
  }
  if (cleanPath === '/home-to-home-tutoring-ethiopia' || cleanPath.endsWith('/home-to-home-tutoring-ethiopia')) {
    return { view: 'website', sectionId: 'service-home', canonicalPath: '/home-to-home-tutoring-ethiopia' };
  }
  if (cleanPath === '/online-tutoring-ethiopia' || cleanPath.endsWith('/online-tutoring-ethiopia')) {
    return { view: 'website', sectionId: 'service-online', canonicalPath: '/online-tutoring-ethiopia' };
  }
  if (cleanPath === '/grade-12-euee-exam-prep' || cleanPath.endsWith('/grade-12-euee-exam-prep')) {
    return { view: 'website', sectionId: 'service-euee', canonicalPath: '/grade-12-euee-exam-prep' };
  }
  if (cleanPath === '/international-curriculum-tutors' || cleanPath.endsWith('/international-curriculum-tutors')) {
    return { view: 'website', sectionId: 'service-igcse', canonicalPath: '/international-curriculum-tutors' };
  }
  if (cleanPath === '/academic-skills-training' || cleanPath.endsWith('/academic-skills-training')) {
    return { view: 'website', sectionId: 'service-skills', canonicalPath: '/academic-skills-training' };
  }
  if (cleanPath === '/tutoring-packages-pricing' || cleanPath.endsWith('/tutoring-packages-pricing')) {
    return { view: 'website', sectionId: 'pricing', canonicalPath: '/tutoring-packages-pricing' };
  }
  if (cleanPath === '/curriculum' || cleanPath.endsWith('/curriculum') || cleanHash === 'educational-levels') {
    return { view: 'website', sectionId: 'educational-levels', canonicalPath: '/curriculum' };
  }
  if (cleanPath === '/contact' || cleanPath.endsWith('/contact') || cleanHash === 'contact') {
    return { view: 'website', sectionId: 'contact', canonicalPath: '/contact' };
  }
  if (cleanPath === '/careers' || cleanPath === '/jobs' || cleanPath.endsWith('/careers') || cleanPath.endsWith('/jobs') || cleanHash === 'jobs' || cleanHash === 'careers') {
    return { view: 'website', sectionId: 'jobs', canonicalPath: '/jobs' };
  }
  const jobsIdx = cleanPath.indexOf('/jobs/');
  if (jobsIdx !== -1) {
    const jobSlugOrId = cleanPath.slice(jobsIdx + '/jobs/'.length);
    return {
      view: 'website',
      sectionId: 'jobs',
      jobSlugOrId,
      canonicalPath: `/jobs/${jobSlugOrId}`,
    };
  }
  const careersIdx = cleanPath.indexOf('/careers/');
  if (careersIdx !== -1) {
    const jobSlugOrId = cleanPath.slice(careersIdx + '/careers/'.length);
    return {
      view: 'website',
      sectionId: 'jobs',
      jobSlugOrId,
      canonicalPath: `/jobs/${jobSlugOrId}`,
    };
  }
  if (cleanHash.startsWith('jobs/')) {
    const jobSlugOrId = cleanHash.slice('jobs/'.length);
    return {
      view: 'website',
      sectionId: 'jobs',
      jobSlugOrId,
      canonicalPath: `/jobs/${jobSlugOrId}`,
    };
  }
  if (cleanHash.startsWith('careers/')) {
    const jobSlugOrId = cleanHash.slice('careers/'.length);
    return {
      view: 'website',
      sectionId: 'jobs',
      jobSlugOrId,
      canonicalPath: `/jobs/${jobSlugOrId}`,
    };
  }
  if (cleanPath === '/register/parent' || cleanPath.endsWith('/register/parent')) {
    return {
      view: 'website',
      sectionId: 'register',
      modal: 'register-parent',
      canonicalPath: '/register/parent',
    };
  }
  if (cleanPath === '/register/tutor' || cleanPath.endsWith('/register/tutor')) {
    return {
      view: 'website',
      sectionId: 'register',
      modal: 'register-tutor',
      canonicalPath: '/register/tutor',
    };
  }

  // Handle direct hash anchors (#services, #mission-vision, #about-us, #register, #faq, #testimonials, #home)
  if (cleanHash && SECTION_PARAM_MAP[cleanHash]) {
    const domId = SECTION_PARAM_MAP[cleanHash];
    return {
      view: 'website',
      sectionId: domId,
      sectionSlug: DOM_ID_TO_SECTION_PARAM[domId] || cleanHash,
      canonicalPath: domId === 'home' ? '/' : `/?section=${DOM_ID_TO_SECTION_PARAM[domId] || cleanHash}`,
    };
  }

  return { view: 'website', canonicalPath: '/' };
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function buildStructuredDataJsonLd(jobs: TutoringJob[], activeJob?: TutoringJob | null): Record<string, any> {
  const openJobs = jobs.filter((j) => j.status === 'open');
  const jobPostings = (activeJob ? [activeJob] : openJobs).map((job) => ({
    '@type': 'JobPosting',
    title: job.title,
    description: `${job.description} Grade: ${job.grade}. Subject: ${job.subject}. Schedule: ${job.schedule}.`,
    identifier: {
      '@type': 'PropertyValue',
      name: 'Ador Tutorial Center',
      value: job.id,
    },
    datePosted: job.postedDate || '2026-09-14',
    validThrough: '2027-09-14T23:59:59Z',
    employmentType: 'PART_TIME',
    hiringOrganization: {
      '@type': 'EducationalOrganization',
      name: 'Ador Tutorial Center',
      sameAs: CANONICAL_BASE_URL,
      logo: `${CANONICAL_BASE_URL}/ador-logo-mark.png`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location || 'Addis Ababa',
        addressCountry: 'ET',
      },
    },
    url: `${CANONICAL_BASE_URL}${getJobCanonicalPath(job)}`,
    baseSalary: {
      '@type': 'MonetaryAmount',
      currency: 'ETB',
      value: {
        '@type': 'QuantitativeValue',
        value: job.monthlyEstimate || 8000,
        unitText: 'MONTH',
      },
    },
  }));

  const cityHubs = [
    { name: 'Ador Tutorial Center - Addis Ababa Hub', locality: 'Addis Ababa', neighborhoods: 'Bole, CMC, Kazanchis, Sarbet, Old Airport, Piassa, Ayat' },
    { name: 'Ador Tutorial Center - Adama Hub', locality: 'Adama', neighborhoods: 'Boku, Dembela, Posta Bet, Franko, Goro' },
    { name: 'Ador Tutorial Center - Hawassa Hub', locality: 'Hawassa', neighborhoods: 'Amora Gedel, Tabor, Piazza' },
    { name: 'Ador Tutorial Center - Bishoftu Hub', locality: 'Bishoftu', neighborhoods: 'Hora, Babogaya, Bishoftu Town' },
    { name: 'Ador Tutorial Center - Bahir Dar Hub', locality: 'Bahir Dar', neighborhoods: 'Kebele 4, Atse Tewodros, Pissa' },
    { name: 'Ador Tutorial Center - Dire Dawa Hub', locality: 'Dire Dawa', neighborhoods: 'Megala, Kebele 02, Taiwan' },
  ].map((hub) => ({
    '@type': 'LocalBusiness',
    name: hub.name,
    description: `Premier 1-on-1 home tutoring and academic training in ${hub.locality} (${hub.neighborhoods}).`,
    url: CANONICAL_BASE_URL,
    telephone: '+251912629431',
    address: {
      '@type': 'PostalAddress',
      addressLocality: hub.locality,
      addressCountry: 'ET',
    },
    priceRange: '$$',
  }));

  const services = [
    { name: 'Home-to-Home Tutoring Ethiopia', desc: 'Personalized 1-on-1 private tutoring directly at your home across Addis Ababa, Adama, and major Ethiopian cities.' },
    { name: 'Grade 12 EUEE Exam Preparation', desc: 'Rigorous national exam coaching with past-paper mastery for Grade 12 Ethiopian University Entrance Examination success.' },
    { name: 'International Curriculum Tutors', desc: 'Expert educators for Cambridge IGCSE, A-Levels, IB, and American K-12 curricula in Ethiopia.' },
    { name: 'Online Tutoring Ethiopia', desc: 'Interactive live virtual lessons with digital whiteboards for students across Ethiopia and the diaspora.' },
  ].map((srv) => ({
    '@type': 'Service',
    serviceType: srv.name,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Ador Tutorial Center',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Ethiopia',
    },
    description: srv.desc,
  }));

  const faqPage = {
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does Ador Tutorial Center vet and verify home tutors in Ethiopia?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Every private tutor undergoes a rigorous 21-point background check, degree verification (BSc/MSc/PhD), criminal record clearance, and pedagogical assessment before placement.',
        },
      },
      {
        '@type': 'Question',
        name: 'What are the tutoring fees and payment structures?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Tutoring fees depend on the grade level, subject, weekly frequency, and whether lessons are in-home or online. Parents pay securely via official monthly invoices verified in the Parent Portal.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do you provide preparation for the Grade 12 EUEE and Grade 8 Ministry exams?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, we specialize in comprehensive exam preparation for Grade 8 Ministry and Grade 12 EUEE national exams with senior university instructors and structured past-paper reviews.',
        },
      },
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': `${CANONICAL_BASE_URL}/#organization`,
        name: 'Ador Tutorial Center',
        slogan: 'Seniority Tutors for all — From Kg to University',
        url: CANONICAL_BASE_URL,
        logo: `${CANONICAL_BASE_URL}/ador-logo-mark.png`,
        description: DEFAULT_SEO_METADATA.description,
        telephone: '+251912629431',
        email: 'info@adortutorial.com',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'ET',
          addressLocality: 'Addis Ababa',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '312',
          bestRating: '5',
          worstRating: '1',
        },
        sameAs: [
          'https://t.me/ADORTUTOR',
          'https://t.me/ADORTUTORS',
          'https://wa.me/251912629431',
        ],
      },
      ...cityHubs,
      ...services,
      faqPage,
      ...jobPostings,
    ],
  };
}

export function syncDocumentSeoAndSchema(params: {
  canonicalPath: string;
  jobs: TutoringJob[];
  activeJob?: TutoringJob | null;
}): void {
  if (typeof document === 'undefined') return;
  const { canonicalPath, jobs, activeJob } = params;

  let pageTitle = DEFAULT_SEO_METADATA.title.default;
  let pageDescription = DEFAULT_SEO_METADATA.description;

  if (activeJob) {
    pageTitle = `${activeJob.title} (${activeJob.location}) | Ador Tutorial Center`;
    pageDescription = `${activeJob.description} Apply now for ${activeJob.subject} (${activeJob.grade}) tutoring in ${activeJob.location}.`;
  } else if (canonicalPath === '/parent-portal') {
    pageTitle = 'Parent & Student Portal | Ador Tutorial Center';
    pageDescription =
      'Manage monthly tuition payments, inspect verified tutor attendance, and review academic progress reports.';
  } else if (canonicalPath === '/tutor-portal') {
    pageTitle = 'Certified Educator Workspace | Ador Tutorial Center';
    pageDescription =
      'Browse active 1-on-1 tutoring placements in Addis Ababa, submit attendance sheets, and manage monthly reports.';
  } else if (canonicalPath === '/admin-portal') {
    pageTitle = 'Executive Administration Desk | Ador Tutorial Center';
    pageDescription =
      'Verify parent tuition receipts, accredit 21-point tutor credentials, and manage placements.';
  } else if (canonicalPath === '/curriculum') {
    pageTitle = 'Academic Curriculum (KG to University, IGCSE, IB) | Ador Tutorial Center';
    pageDescription =
      'Explore our 1-on-1 home and online tutoring programs for Ethiopian National Curriculum, Cambridge IGCSE, A-Levels, and IB.';
  } else if (canonicalPath === '/careers') {
    pageTitle = 'Active Tutoring Vacancies & Educator Careers | Ador Tutorial Center';
    pageDescription =
      'Apply for open home and online tutoring positions across Addis Ababa. Competitive monthly compensation for BSc, MSc, and PhD educators.';
  } else if (canonicalPath === '/contact') {
    pageTitle = 'Direct Academic Consultation & Contact | Ador Tutorial Center';
    pageDescription =
      'Contact Ador Tutorial Center in Addis Ababa via phone, Telegram (@adortutors), or WhatsApp for immediate student placement.';
  } else if (canonicalPath === '/register/parent') {
    pageTitle = 'Parent & Student Intake Registration | Ador Tutorial Center';
    pageDescription =
      'Request a vetted 1-on-1 private home or online tutor for your child from KG to University in Ethiopia.';
  } else if (canonicalPath === '/register/tutor') {
    pageTitle = '21-Point Educator Accreditation & Registration | Ador Tutorial Center';
    pageDescription =
      'Register as a certified private tutor with Ador Tutorial Center in Addis Ababa, Ethiopia.';
  } else if (canonicalPath === '/home-tutors-addis-ababa') {
    pageTitle = 'Private Home Tutors in Addis Ababa | 1-on-1 Academic Tutoring — Ador Tutorial Center';
    pageDescription = 'Top-rated private home tutors in Addis Ababa (Bole, CMC, Kazanchis, Sarbet, Old Airport). Certified 1-on-1 educators from KG to University and national exams.';
  } else if (canonicalPath === '/home-tutors-adama') {
    pageTitle = 'Home Tutors in Adama | Private Tutoring & Exam Prep — Ador Tutorial Center';
    pageDescription = 'Expert home tutors in Adama (Boku, Dembela, Posta Bet, Franko) for Ethiopian national curriculum and international school subjects.';
  } else if (canonicalPath === '/home-tutors-hawassa') {
    pageTitle = 'Home Tutors in Hawassa | Private Academic Tutoring — Ador Tutorial Center';
    pageDescription = 'Professional home-to-home tutoring services in Hawassa for elementary, high school, and university entrance examination preparation.';
  } else if (canonicalPath === '/home-tutors-bishoftu') {
    pageTitle = 'Home Tutors in Bishoftu | 1-on-1 Tutoring & Exam Coaching — Ador Tutorial Center';
    pageDescription = 'Verified 1-on-1 home tutors in Bishoftu offering personalized academic support and exam preparation for students.';
  } else if (canonicalPath === '/home-tutors-bahir-dar') {
    pageTitle = 'Home Tutors in Bahir Dar | Private Tutoring & Academic Support — Ador Tutorial Center';
    pageDescription = 'Experienced private home tutors in Bahir Dar delivering expert instruction across STEM, languages, and national exams.';
  } else if (canonicalPath === '/home-tutors-dire-dawa') {
    pageTitle = 'Home Tutors in Dire Dawa | 1-on-1 Private Tutoring — Ador Tutorial Center';
    pageDescription = 'Trusted home tutoring and academic training in Dire Dawa with background-checked certified educators.';
  } else if (canonicalPath === '/home-to-home-tutoring-ethiopia') {
    pageTitle = 'Home-to-Home Tutoring Ethiopia | Direct In-Home Private Tutors — Ador Tutorial Center';
    pageDescription = 'Ethiopia’s leading home-to-home tutoring network connecting families with vetted senior educators for customized 1-on-1 learning.';
  } else if (canonicalPath === '/online-tutoring-ethiopia') {
    pageTitle = 'Online Tutoring Ethiopia | Live Virtual 1-on-1 Lessons — Ador Tutorial Center';
    pageDescription = 'Interactive live virtual 1-on-1 tutoring sessions with digital whiteboards for students across Ethiopia and the global diaspora.';
  } else if (canonicalPath === '/grade-12-euee-exam-prep') {
    pageTitle = 'Grade 12 EUEE Exam Preparation & National Tutors — Ador Tutorial Center';
    pageDescription = 'Rigorous Grade 12 Ethiopian University Entrance Examination (EUEE) coaching with past-paper mastery and expert subject specialists.';
  } else if (canonicalPath === '/international-curriculum-tutors') {
    pageTitle = 'Cambridge IGCSE, IB & International Curriculum Tutors Ethiopia — Ador Tutorial Center';
    pageDescription = 'Specialized tutors for Cambridge IGCSE, A-Levels, IB, and American K-12 curricula with proven international school expertise.';
  } else if (canonicalPath === '/academic-skills-training') {
    pageTitle = 'Academic & Soft Skills Training Ethiopia | Student Coaching — Ador Tutorial Center';
    pageDescription = 'Comprehensive study skills, critical thinking, and academic training programs designed for Ethiopian students from KG to University.';
  } else if (canonicalPath === '/tutoring-packages-pricing') {
    pageTitle = 'Tutoring Packages & Fee Estimator | Transparent Pricing — Ador Tutorial Center';
    pageDescription = 'Transparent tutoring packages and fee calculator for home-to-home and online academic support across Ethiopia.';
  }

  const fullCanonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath === '/' ? '' : canonicalPath}`;

  document.title = pageTitle;
  upsertMetaTag('name', 'description', pageDescription);
  upsertMetaTag('name', 'keywords', DEFAULT_SEO_METADATA.keywords.join(', '));
  upsertMetaTag('property', 'og:title', activeJob ? pageTitle : DEFAULT_SEO_METADATA.openGraph.title);
  upsertMetaTag(
    'property',
    'og:description',
    activeJob ? pageDescription : DEFAULT_SEO_METADATA.openGraph.description
  );
  upsertMetaTag('property', 'og:url', fullCanonicalUrl);
  upsertMetaTag('property', 'og:site_name', DEFAULT_SEO_METADATA.openGraph.siteName);
  upsertMetaTag('property', 'og:locale', DEFAULT_SEO_METADATA.openGraph.locale);
  upsertMetaTag('property', 'og:type', DEFAULT_SEO_METADATA.openGraph.type);
  upsertMetaTag('name', 'twitter:title', activeJob ? pageTitle : DEFAULT_SEO_METADATA.openGraph.title);
  upsertMetaTag('name', 'twitter:description', pageDescription);
  upsertCanonicalLink(fullCanonicalUrl);

  const jsonLdPayload = buildStructuredDataJsonLd(jobs, activeJob);
  let scriptEl = document.getElementById('ador-dynamic-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'ador-dynamic-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLdPayload);
}

/**
 * Sanitizes plain text input against XSS injection vectors.
 */
export function sanitizeTextInput(input: string): string {
  if (!input) return '';
  return String(input)
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

/**
 * Validates and sanitizes dynamic URLs before rendering inside iframes or preview canvases.
 */
export function sanitizeSafeDocumentUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('data:application/pdf;base64,') ||
    trimmed.startsWith('data:image/png;base64,') ||
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('data:image/svg+xml;utf8,') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  return '';
}
