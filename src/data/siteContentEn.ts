import {
  HOME_CONTENT,
  MASTERCLASS_CONTENT,
  SHARED_TESTIMONIALS,
  SITE_CONFIG,
  WORKSHOP_CONTENT,
  type FaqItem,
  type PackItem,
  type PlacementItem,
  type TestimonialItem,
} from './siteContent';
import type { SiteLanguage } from '../context/LanguageContext';

export const SITE_CONFIG_EN = {
  brandName: 'Aziz Chafi',
  regions: ['Canada', 'Morocco', 'France', 'Algeria', 'Tunisia'],
  multinationals: ['Salesforce', 'Oracle', 'Zoho', 'Nielsen'],
  consultation: {
    price: '$150 CAD',
    duration: '1 hour',
    format: 'Live via Google Meet',
    deliverable: 'Immediate strategic roadmap',
    localization: 'Tailored to your location',
    paymentOptions: ['Credit / Debit Card', 'Interac e-Transfer', 'Google Calendar Booking'],
  },
  masterclass: {
    dateLabel: 'December 18, 2026 · 12:00 PM · Toronto',
    dateShort: 'December 18, 2026',
    isoTarget: '2026-12-18T12:00:00-05:00',
    timezone: 'America/Toronto',
    price: '$97 CAD',
    duration: '90 minutes live on Google Meet',
    paymentNote: 'Secure checkout via Stripe',
  },
  workshop: {
    title: 'The 60% to Market-Ready Experience',
    dateLabel: 'December 18, 2026 · 12:00 PM · America/Toronto',
    isoTarget: '2026-12-18T12:00:00-05:00',
    timezone: 'America/Toronto',
    price: '$290 CAD',
    paymentLabel: 'One-time payment',
    paymentLabelEn: 'One-time payment',
    status: 'closed' as 'open' | 'closed',
    stripeUrl: '',
    closedMessage: 'Registrations are currently closed.',
  },
};

export const SHARED_TESTIMONIALS_EN: TestimonialItem[] = [
  {
    id: 'khalil',
    name: 'S. Khalil',
    role: 'Junior Auditor',
    location: 'Toronto',
    compensation: '$105K CAD/yr',
    context: 'Targeted repositioning and interview prep for the Toronto market',
    quote:
      'Before coaching, my applications went unanswered despite my degree. After rebuilding my resume for ATS filters and mastering Canadian interview standards, I landed a Junior Auditor role at $105K in Toronto.',
  },
  {
    id: 'benhaddou',
    name: 'N. Benhaddou',
    role: 'Project Manager',
    location: 'Canada (signed before arrival)',
    compensation: '$115K CAD/yr',
    context: 'Pre-arrival Canadian job preparation and hidden market strategy',
    quote:
      'By preparing alongside my immigration process, I never had to start over from scratch. I signed my Project Manager offer at $115K before even landing in Canada.',
  },
  {
    id: 'amrani',
    name: 'M. Amrani',
    role: 'Director of Cybersecurity',
    location: 'Ottawa',
    compensation: '$250K CAD/yr',
    context: 'Executive positioning, decision-maker outreach, and salary negotiation',
    quote:
      'Aziz’s field-tested approach helped me translate my international experience to an executive standard, reach hiring decision-makers directly, and negotiate a Director of Cybersecurity offer at $250K in Ottawa.',
  },
];

export const HOME_CONTENT_EN: typeof HOME_CONTENT = {
  ...HOME_CONTENT,
  hero: {
    kicker: 'Permanent Residence + Career Strategy',
    title: '+100K After PR',
    description:
      'A structured, high-conviction system to secure your permanent residence and step into qualified $100K–$250K+ roles in Canada.',
    presentation:
      'Aziz — 15+ years in top management at global multinationals: Salesforce, Oracle, Zoho, and Nielsen',
    metrics: [
      { value: '15+ yrs', label: 'in multinationals' },
      { value: '$100K–250K+', label: 'Target salary band' },
      { value: '50%+', label: 'Unlisted roles (hidden market)' },
      { value: '2-in-1', label: 'PR + Career' },
    ],
  },
  placements: {
    kicker: 'Roles landed by our clients inside leading employers',
    title: 'Driven by structured, market-aligned career coaching',
    items: [
      {
        role: 'Director of Cybersecurity',
        company: 'IBM',
        salary: '$250K+ CAD/yr + bonus',
        category: 'Tech & Produit',
      },
      {
        role: 'Management Consultant',
        company: 'Accenture',
        salary: '$180K CAD/yr + bonus',
        category: 'Conseil & Finance',
      },
      {
        role: 'Senior Finance Analyst',
        company: 'Deloitte',
        salary: '$145K CAD/yr',
        category: 'Conseil & Finance',
      },
      {
        role: 'Account Executive',
        company: 'Salesforce',
        salary: '$135K CAD/yr + commission',
        category: 'Tech & Produit',
      },
      {
        role: 'Program Manager',
        company: 'Shopify',
        salary: '$125K CAD/yr + equity',
        category: 'Tech & Produit',
      },
      {
        role: 'Marketing Manager',
        company: 'TELUS',
        salary: '$118K CAD/yr',
        category: 'Opérations & RH',
      },
      {
        role: 'Supply Chain Manager',
        company: 'Hydro-Québec',
        salary: '$112K CAD/yr + benefits',
        category: 'Opérations & RH',
      },
      {
        role: 'IT Project Manager',
        company: 'ArcelorMittal',
        salary: '$110K CAD/yr',
        category: 'Tech & Produit',
      },
      {
        role: 'Talent Acquisition Partner',
        company: 'Scotiabank',
        salary: '$95K CAD/yr',
        category: 'Opérations & RH',
      },
    ] as PlacementItem[],
    rangeLabel: 'Target compensation: $100K – $250K+ CAD/yr',
    rangeNote: 'Depending on background, seniority, and industry',
  },
  packs: {
    kicker: 'Our Packages',
    title: 'Elite Career in Canada. One Strategic Execution System.',
    description:
      'Choose based on your priority: position your profile, generate real interviews, or negotiate your final signed offer.',
    items: [
      {
        number: '01',
        code: 'Package 1',
        name: 'Market Positioning & Readiness',
        tagline: 'Strategic profile architecture and Canadian market readiness',
        objective: 'Structured profile ready to apply with precision',
        highlights: ['ATS-optimized resumes', '3 coaching sessions'],
        details: [
          'Dual ATS-optimized resumes',
          'Strategic profile repositioning',
          'Executive career narrative & pitch',
          'Canadian interview pitch preparation',
          'Complete LinkedIn profile overhaul',
          'Targeted application methodology',
        ],
        closing:
          '3 structured sessions to build a rock-solid foundation, sharp positioning, and an actionable application plan.',
      },
      {
        number: '02',
        code: 'Package 2',
        name: 'Market Access & Interview Generation',
        tagline: 'Hands-on execution and consistent interview generation',
        objective: 'Secured interviews and an active application pipeline',
        highlights: ['Includes Package 1', '5–10 targeted applications', '6 coaching sessions'],
        details: [
          'Live co-executed applications & fine-tuned resumes',
          'Multi-province targeting & hidden market activation',
          'Structured active opportunity pipeline',
          'Mock interviews calibrated to Canadian standards',
          'LinkedIn optimization, references & repositioning',
          'Targeted upskilling or certification guidance if needed',
        ],
        closing:
          '6 "learning by doing" sessions: live execution together, fieldwork between sessions, and continuous calibration until interviews convert.',
        recommended: true,
      },
      {
        number: '03',
        code: 'Package 3',
        name: 'Signed Offer & Executive Placement',
        tagline: 'End-to-end strategy all the way to your signed contract',
        objective: 'Signed offer and validated onboarding',
        highlights: [
          'Includes all prior packages',
          'Salary negotiation',
          'Support through offer signing',
        ],
        details: [
          'Up to 100 targeted applications',
          'Advanced hidden market access & industry networking',
          'Full interview coaching through final executive rounds',
          'Background check readiness & final offer validation',
          'Total compensation & equity/bonus negotiation',
          'Offer comparison and decision advisory',
        ],
        closing:
          'Hands-on "learning by doing" partnership until your employment contract is officially signed.',
      },
    ] as PackItem[],
    hesitationTitle: 'Unsure which package fits best?',
    hesitationText:
      'Start directly with career coaching—or integrate it seamlessly alongside your Permanent Residence track from day one.',
  },
  executiveBio: {
    kicker: 'Executive Track Record',
    name: 'Aziz Chafi',
    role: 'Vice President — Career Strategy & Immigration',
    background:
      '15+ years of top management leadership across global multinationals and multi-industry growth environments.',
    companies: ['Salesforce', 'Oracle', 'Nielsen', 'Zoho'],
    impact: [
      {
        value: 'Regional VP',
        label: 'Led North American commercial teams, revenue growth & executive hiring',
      },
      {
        value: '250+',
        label: 'teams guided',
      },
      {
        value: '1,000+',
        label: 'professionals coached',
      },
    ],
    approach:
      '"Learning by doing" — a field-tested system forged inside Fortune 500 standards, built purely for execution, clarity, and measurable career transformation.',
  },
  faqs: [
    {
      question: 'How does your program differ from a traditional immigration agency?',
      answer:
        'Traditional agencies stop the moment your visa or PR is approved. Our 2-in-1 framework integrates professional positioning, ATS optimization, hidden market outreach, and Canadian interview coaching from day one so you target qualified roles upon arrival.',
    },
    {
      question: 'I am based in North Africa or Europe — is this program for me?',
      answer:
        'Yes. We coach professionals across Morocco, France, Algeria, Tunisia, and Canada. All sessions take place live via Google Meet, aligned with your time zone, location, and arrival timeline.',
    },
    {
      question: 'Does this work whether I am already in Canada or planning to move?',
      answer:
        'Both. Before moving, we align your PR pathway with your career blueprint so your pipeline is ready early. Already in Canada, we immediately focus on repositioning, targeted outreach, and interview conversion.',
    },
    {
      question: 'I am already in Canada looking for a job or career pivot — can I join?',
      answer:
        'Absolutely. You can enter our career coaching packages directly—without immigration services—to accelerate your search, break into the $100K–$250K+ bracket, or pivot roles cleanly.',
    },
    {
      question: 'Can career coaching run alongside PR, or can I book just one session?',
      answer:
        'Yes. Career coaching runs smoothly alongside your PR process. You can also start with a single 1-hour Strategic Consultation ($150 CAD) and decide afterward whether to continue independently or inside a full package.',
    },
    {
      question: 'Is Package 1 really included with Permanent Residence?',
      answer:
        'Yes. Inside our PR + Career package, Package 1 (Market Positioning & Readiness) is included from the start so your career foundation is built alongside your immigration file.',
    },
    {
      question: 'How much is the initial consultation, and is it credited toward a package?',
      answer:
        'The consultation is $150 CAD. If you enroll in a PR + Career coaching package, that full amount is automatically credited toward your package.',
    },
    {
      question: 'Do I need prior Canadian experience to succeed?',
      answer:
        'No. Canadian hiring managers care most about whether you translate international achievements into local business standards, metrics, and language—precisely what our repositioning system delivers.',
    },
    {
      question: 'What compensation range can I target in Canada?',
      answer:
        'Our clients typically target $100K to $250K+ CAD/year depending on seniority, function, and industry. During your Strategic Consultation, we calibrate a realistic target backed by live Canadian benchmarks.',
    },
    {
      question: 'Can I apply this system outside Canada?',
      answer:
        'The program is specifically calibrated for North American and Canadian corporate hiring standards, though our ATS, hidden-market, and salary negotiation frameworks apply broadly across international markets.',
    },
    {
      question: 'How can I pay for the consultation or programs?',
      answer:
        'Payments adapt to your location: international credit/debit card (Visa / Mastercard via Stripe), Interac e-Transfer within Canada, or booking confirmation via Google Calendar.',
    },
  ] as FaqItem[],
  booking: {
    title: 'Ready to launch your career in Canada?',
    description:
      'Your 1-on-1 Strategic Consultation is the direct launchpad for Career Coaching or PR + Career.',
  },
};

export const MASTERCLASS_CONTENT_EN: typeof MASTERCLASS_CONTENT = {
  hero: {
    eyebrow: 'Land a qualified role in Canada',
    statHighlight: '+ 100K',
    title: 'Canadian — The Blueprint',
    description:
      'Position your experience, target the right roles, and ace Canadian corporate interviews.',
    host: 'Hosted by Aziz Chafi',
    countdownLabel: 'Next live cohort starts in',
  },
  program: {
    kicker: 'Curriculum — What you will master',
    title: '5 executable pillars for the Canadian market',
    description: '90 minutes. Zero fluff, pure system, ready to execute.',
    modules: [
      {
        number: '01',
        title: 'Decode the Canadian job market — what recruiters never tell you',
        description:
          'The unwritten rules of Canadian hiring. What gets a profile shortlisted or rejected in under 30 seconds—seen from the executive side after 15 years in top management.',
      },
      {
        number: '02',
        title: 'Reposition your background for $100K+ roles',
        description:
          'Turn an international career into a compelling narrative Canadian hiring leaders value immediately. Resume, LinkedIn, and executive pitch aligned to local demand.',
      },
      {
        number: '03',
        title: 'Access roles before they are ever posted publicly',
        description:
          '50%+ of qualified positions never hit job boards. Learn exact frameworks for unlocking the hidden job market—strategic outreach, warm intros, and decision-maker access.',
      },
      {
        number: '04',
        title: 'Master the Canadian corporate interview',
        description:
          'The answer structures hiring panels expect, behavioral traps to avoid, and how to command authority rather than chase approvals.',
      },
      {
        number: '05',
        title: 'Negotiate your offer with executive confidence',
        description:
          'The exact playbook to add $10K to $20K+ to your compensation package—on the same role, with the same profile.',
      },
    ],
  },
  beliefs: {
    kicker: 'Who this is for — Myths vs. market reality',
    title: 'What holds skilled professionals back',
    description:
      'These 4 assumptions cost qualified candidates months of missed income. Spot yours.',
    items: [
      {
        number: '01',
        myth: 'My language accent keeps me out of six-figure roles.',
        reality:
          'You self-reject before even applying. Waiting to feel "ready" costs you months of traction.',
      },
      {
        number: '02',
        myth: 'My international experience does not count in Canada.',
        reality:
          'You settle for roles far below your seniority simply because you assume you must start over.',
      },
      {
        number: '03',
        myth: 'Without a local network, every door stays closed.',
        reality:
          'Cold-applying into ATS portals without a hidden-market strategy leaves you invisible.',
      },
      {
        number: '04',
        myth: 'I have to accept the first offer or risk losing it.',
        reality:
          'You leave $10K–$20K+ on the table out of uncertainty and lack of structured negotiation scripts.',
      },
    ],
  },
  host: {
    kicker: 'Meet your host',
    title: '15 years on the inside. Now I open the playbook for you.',
    text: 'Engineer. MBA. 15+ years in top management inside North America’s most demanding multinationals—Salesforce, Oracle, Nielsen. I built high-performing teams in complex corporate environments, guided 250+ professionals through career transformations, and coached over 1,000 teams on execution and performance. You get the perspective of someone who sat on the hiring side—who evaluated, shortlisted, and approved compensation.',
  },
  pricing: {
    kicker: 'Next Cohort & Enrollment',
    title: 'Reserve your seat for December 18, 2026',
    priceLabel: 'Masterclass Pass — $97 CAD',
    durationLabel: '90 minutes live on Google Meet',
    securityLabel: 'Secure checkout via Stripe',
  },
  faqs: [
    {
      question: 'When does the Masterclass take place?',
      answer: 'Live sessions run on the 18th of every month at 12:00 PM Toronto time (EST/EDT).',
    },
    {
      question: 'How long is the live session?',
      answer: '90 minutes live on Google Meet, including strategic Q&A.',
    },
    {
      question: 'Can I attend before arriving in Canada?',
      answer:
        'Yes. Most attendees join before landing so their resume, positioning, and pipeline are ready from day one.',
    },
  ] as FaqItem[],
};

export const WORKSHOP_CONTENT_EN: typeof WORKSHOP_CONTENT = {
  ...WORKSHOP_CONTENT,
  hero: {
    eyebrow: 'Exclusive live workshop',
    title: 'The 60% to Market-Ready Experience',
    leadStatement: "You Don't Need to Start From Zero.",
    subStatement: 'Discover Your Value. Close Your Gaps. Accelerate Your Career.',
    description:
      'In three hands-on hours with Aziz Chafi, uncover your transferable skills, pinpoint exact market gaps, and build your Canadian positioning live.',
  },
  credibility: [
    { value: '15+ yrs', label: 'Top management leadership experience' },
    { value: '350+', label: 'Skilled professionals guided' },
    { value: 'Oracle · Salesforce · Nielsen · Zoho', label: 'Global enterprise pedigree' },
    { value: '$100K–250K+ CAD', label: 'Client market outcomes' },
  ],
  method60: {
    ...WORKSHOP_CONTENT.method60,
    kicker: 'The 60% Method',
    title: 'From Existing Experience to Market Readiness.',
    description:
      'Surface the strengths you already hold, quantify their market value, and target only the gaps that unlock interviews.',
    steps: [
      {
        number: '01',
        title: 'Discover Your Hidden Assets',
        description:
          'Inventory your measurable wins, solved problems, and executive scope already delivered.',
      },
      {
        number: '02',
        title: 'Identify Transferable Skills',
        description:
          'Translate your capabilities into concrete evidence valued across Canadian industries.',
      },
      {
        number: '03',
        title: 'Understand Market Requirements',
        description:
          'Benchmark real Canadian postings to separate core hiring criteria from noise.',
      },
      {
        number: '04',
        title: 'Identify Your Skills Gaps',
        description:
          'Pinpoint the exact 40% gaps that truly matter for your selected target roles.',
      },
      {
        number: '05',
        title: 'Develop Missing Competencies',
        description:
          'Prioritize high-ROI credentials and proof-of-work projects that remove hiring friction.',
      },
      {
        number: '06',
        title: 'Build Your Strategic Positioning',
        description:
          'Connect your assets, proof points, and action roadmap into one sharp market identity.',
      },
    ],
    disclaimer:
      'Percentages illustrate the framework. Individual assets and gaps vary by participant and target role.',
  },
  learningOutcomes: {
    ...WORKSHOP_CONTENT.learningOutcomes,
    kicker: 'Targeted Learning Outcomes',
    title: 'From Uncertainty to Strategic Clarity.',
  },
  curriculum: {
    ...WORKSHOP_CONTENT.curriculum,
    kicker: 'The Curriculum',
    title: '180 Minutes. Real Work. Strategic Transformation.',
    description:
      'Seven guided modules turning methodology into live work—from asset mapping to Q&A.',
    modules: [
      {
        number: '01',
        title: 'Professional Identity & Hidden Assets',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Uncover your core professional identity, hidden assets, transferable strengths, and competitive edge.',
        exercise: 'Professional Asset Mapping',
      },
      {
        number: '02',
        title: 'Canadian Market Intelligence',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Decode Canadian industry standards, job titles, employer priorities, and recruiter decision triggers.',
        exercise: 'Market Opportunity Mapping',
      },
      {
        number: '03',
        title: 'Strategic Career Positioning',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Lock in your primary and adjacent target roles, transition paths, and value proposition.',
        exercise: 'Target Role Selection',
      },
      {
        number: '04',
        title: 'Skills Mapping & Gap Analysis',
        duration: '30 minutes',
        minutes: 30,
        description:
          'Audit target job descriptions against your track record to isolate missing skills and smart upskilling.',
        exercise: 'Transferable Skills Matrix',
      },
      {
        number: '05',
        title: 'Professional Branding & Market Readiness',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Craft your value proposition, align your resume and LinkedIn, and frame achievements by impact.',
        exercise: 'Professional Value Proposition',
      },
      {
        number: '06',
        title: '30/60/90-Day Career Roadmap',
        duration: '25 minutes',
        minutes: 25,
        description:
          'Set clear milestones across credentials, portfolio projects, outreach, and targeted applications.',
        exercise: 'Career Execution Roadmap',
      },
      {
        number: '07',
        title: 'Live Strategic Q&A',
        duration: '15 minutes',
        minutes: 15,
        description:
          'Direct Q&A with Aziz Chafi—clarify frameworks, stress-test positioning, and set next steps.',
        exercise: 'Direct Strategic Feedback',
      },
    ],
  },
  frameworks: {
    ...WORKSHOP_CONTENT.frameworks,
    kicker: 'Five Executive Frameworks',
    title: "Don't Just Learn. Leave Equipped.",
    description: 'All five tools are included inside the Workshop.',
    items: [
      {
        number: '01',
        title: 'Target Role Profile',
        description:
          'Define primary and alternative target roles calibrated to Canadian market demand.',
      },
      {
        number: '02',
        title: 'Transferable Skills Matrix',
        description:
          'Structure and translate your existing experience into employer-recognized proof.',
      },
      {
        number: '03',
        title: 'Skills Gap Assessment',
        description:
          'Audit real gaps between your profile and recurring Canadian job requirements.',
      },
      {
        number: '04',
        title: '30/60/90-Day Career Roadmap',
        description:
          'Map upcoming priorities: learning sprints, practical proof, outreach, and applications.',
      },
      {
        number: '05',
        title: 'Professional Positioning Statement',
        description:
          'Articulate a sharp value statement across your resume, LinkedIn, and interviews.',
      },
    ],
  },
  positioning: {
    ...WORKSHOP_CONTENT.positioning,
    kicker: 'Positioning',
    title: 'Your Experience Is Worth More Than You Think.',
    description:
      'You already hold deep experience, strong credentials, and high-value skills. Turning them into Canadian offers requires identifying, framing, and communicating your market worth.',
    closing: 'Stop Starting Over. Start Positioning Smarter.',
  },
  testimonialsIntro: {
    kicker: 'Client Outcomes',
    title: 'Real People. Real Careers. Real Results.',
    description: 'Verified individual journeys from Aziz Chafi coaching clients.',
  },
  booking: {
    ...WORKSHOP_CONTENT.booking,
    kicker: 'Enrollment',
    title: 'Invest in Your Next Career Move.',
    description:
      'Three intensive hours of guided execution with Aziz Chafi, live exercises, and five frameworks.',
    includedTitle: 'Everything included',
    included: [
      'Three live hours on Google Meet with Aziz Chafi',
      'Seven structured modules (180 minutes of execution)',
      'Guided live exercises applied to your profile',
      'Canadian market intelligence & role decoding',
      'Transferable skills matrix mapping',
      'Strategic career positioning blueprint',
      'Structured Skills Gap Assessment',
      '30/60/90-day career execution roadmap',
      'All five professional frameworks included',
      'Live strategic Q&A session',
    ],
  },
  faqs: [
    {
      question: 'Do I need prior Canadian experience?',
      answer:
        'No. The 60% Method is specifically designed to leverage your existing international track record, surface transferable assets, and close only high-impact local gaps.',
    },
    {
      question: 'Can I join from outside Canada?',
      answer:
        'Yes. The Workshop takes place live via Google Meet so you can join from anywhere in the world—including before arriving in Canada (reference timezone: America/Toronto).',
    },
    {
      question: 'What is the difference between the Masterclass and the Workshop?',
      answer:
        'The Masterclass (90 minutes) delivers the strategic playbook to crack the $100K+ market. The Workshop (180 minutes) is a hands-on execution session with 6 live exercises, gap analysis, a 30/60/90-day roadmap, 5 frameworks, and live Q&A.',
    },
    {
      question: 'Should I prepare my resume beforehand?',
      answer:
        'Yes. Bring your current resume, LinkedIn link, and 2–3 target job postings so you leave with tailored outputs completed live.',
    },
    {
      question: 'Does this Workshop apply to my industry?',
      answer:
        'Yes. The frameworks support Engineering, IT, Finance, Banking, Sales, Marketing, Operations, HR, Project Management, Consulting, Business Analysis, and Management.',
    },
  ] as FaqItem[],
  conclusion: {
    title: 'Your Experience Deserves Better Opportunities.',
    subtitle: 'Stop Starting Over. Start Positioning Smarter.',
    description:
      'Turn your experience into a clear competitive edge. Unlock your real market potential and execute a strategy worthy of your ambition.',
    signature: 'Remember, with Aziz, careers rise with ease.',
  },
};

export function getLocalizedSiteData(lang: SiteLanguage) {
  if (lang === 'en') {
    return {
      siteConfig: SITE_CONFIG_EN,
      sharedTestimonials: SHARED_TESTIMONIALS_EN,
      homeContent: HOME_CONTENT_EN,
      masterclassContent: MASTERCLASS_CONTENT_EN,
      workshopContent: WORKSHOP_CONTENT_EN,
    };
  }
  return {
    siteConfig: SITE_CONFIG,
    sharedTestimonials: SHARED_TESTIMONIALS,
    homeContent: HOME_CONTENT,
    masterclassContent: MASTERCLASS_CONTENT,
    workshopContent: WORKSHOP_CONTENT,
  };
}
