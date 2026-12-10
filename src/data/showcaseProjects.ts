import type { CSSProperties } from 'react';
import { ShowcaseCategory, Student } from '../types';
// 18 unique AI-generated 3D studio renders (unused elsewhere on site)
import sw01SupplyGraphImg from '../assets/images/proj_supply_graph_1796810374555.jpg';
import sw02VoiceAcousticsImg from '../assets/images/showcase_voice_acoustics_1796809915539.jpg';
import sw03LlmRoutingImg from '../assets/images/proj_llm_routing_1796810374493.jpg';
import sw04VirtualInterviewImg from '../assets/images/proj3d_virtual_interview_1796812118465.jpg';
import sw05EmotionAnalyzerImg from '../assets/images/proj3d_emotion_analyzer_1796812119504.jpg';
import sw06CyberThreatImg from '../assets/images/proj_cyber_threat_1796810373951.jpg';
import sw07SmartLogisticsImg from '../assets/images/showcase_smart_logistics_1796809915039.jpg';
import sw08PlantVisionImg from '../assets/images/showcase_plant_vision_1796809914620.jpg';
import sw09OptiflowImg from '../assets/images/proj3d_optiflow_conduit_1796812118919.jpg';
import sw10SmartLearnImg from '../assets/images/proj3d_smart_learn_1796812120404.jpg';
import sw11EmergencyDispatchImg from '../assets/images/proj_emergency_dispatch_1796810377684.jpg';
import sw16AgentNexusImg from '../assets/images/showcase_agent_nexus_1796809918394.jpg';
import hw01SmartKioskImg from '../assets/images/proj_smart_kiosk_1796810375150.jpg';
import hw02DeliveryRoverImg from '../assets/images/proj_delivery_rover_1796810375802.jpg';
import hw03FetalCareImg from '../assets/images/proj3d_fetal_care_1796812121599.jpg';
import hw05WearableImg from '../assets/images/showcase_iot_wearable_1796809917050.jpg';
import hw08DroneWireImg from '../assets/images/drone_wire_detect_1796878456151.jpg';
import st01AgencyAutomationImg from '../assets/images/proj3d_agency_automation_1796812119991.jpg';
import st04MedtechHudImg from '../assets/images/showcase_medtech_hud_1796809917164.jpg';
import hijasdheenPhotoImg from '../assets/images/members/hijasdheen.jpeg';
import ikshanaSherinPhotoImg from '../assets/images/members/ikshana_sherin.jpeg';
import jeevaGPhotoImg from '../assets/images/members/jeeva_g.jpeg';
import karthikeyanPhotoImg from '../assets/images/members/karthikeyan.jpeg';
import kaushikPhotoImg from '../assets/images/members/kaushik_s.jpeg';
import kavineshPhotoImg from '../assets/images/members/kavinesh.jpeg';
import kaviyarasiPhotoImg from '../assets/images/members/kaviyarasi.jpeg';
import kishoreGPhotoImg from '../assets/images/members/kishore_g.jpeg';
import kishoreSPhotoImg from '../assets/images/members/kishore_s.jpeg';
import kowsickPhotoImg from '../assets/images/members/kowsick_s.jpeg';
import meenatchiPhotoImg from '../assets/images/members/meenatchi_sundharam_v.jpeg';
import mohamedAsimPhotoImg from '../assets/images/members/mohamed_asim.jpeg';
import mohamedBayasPhotoImg from '../assets/images/members/mohamed_bayas_m.jpg';
import mohamedSanuPhotoImg from '../assets/images/members/mohamed_sanu.jpeg';
import mohammedSakilPhotoImg from '../assets/images/members/mohammed_sakil.jpeg';
import mohanPhotoImg from '../assets/images/members/mohan.jpeg';
import mohanambigaPhotoImg from '../assets/images/members/mohanambiga.jpeg';
import hashimKhanPhotoImg from '../assets/images/members/muhammed_hashim_khan.jpeg';
import mukilaPhotoImg from '../assets/images/members/mukila.jpeg';
import muthuramanPhotoImg from '../assets/images/members/muthuraman.jpeg';
import nishanthPhotoImg from '../assets/images/members/nishanth_a.jpeg';
import nishanthPPhotoImg from '../assets/images/members/nishanth_p.jpeg';
import nivyasriPhotoImg from '../assets/images/members/nivyasri.jpeg';
import paulJevisonPhotoImg from '../assets/images/members/paul_jevison.jpeg';
import pavithraPhotoImg from '../assets/images/members/pavithra_r.jpeg';
import poojaPhotoImg from '../assets/images/members/pooja_s.jpeg';
import pranavPSPhotoImg from '../assets/images/members/pranav_p_s.jpeg';
import pranavaSaaiPhotoImg from '../assets/images/members/pranava_saai.jpeg';
import praveenKumarRPhotoImg from '../assets/images/members/praveen_kumar_r.jpeg';
import praveenPhotoImg from '../assets/images/members/praveen.jpeg';
import prethikaBPhotoImg from '../assets/images/members/prethika_b.jpeg';
import priyaPhotoImg from '../assets/images/members/priya_s.jpeg';
import ragamalavigaPhotoImg from '../assets/images/members/ragamalaviga.jpeg';
import ragulPhotoImg from '../assets/images/members/ragul_v.jpeg';
import sivaSubramanyamPhotoImg from '../assets/images/members/siva_subramanyam.jpeg';
import zubairPhotoImg from '../assets/images/members/zubair.jpg';

export interface MemberPhotoSpec {
  url: string;
  faceX: number; // Horizontal face center (%) in source photo
  faceY: number; // Vertical face center (%) in source photo
  zoom: number;  // Scale factor for consistent head-and-shoulders framing
  ratio: number; // Natural image aspect ratio (width / height)
}

const MEMBER_PHOTO_SPECS: Record<string, MemberPhotoSpec> = {
  'hijasdheen': { url: hijasdheenPhotoImg, faceX: 50, faceY: 28, zoom: 1.15, ratio: 0.75 },
  'ikshana sherin': { url: ikshanaSherinPhotoImg, faceX: 50, faceY: 41, zoom: 1.0, ratio: 0.75 },
  'jeeva g': { url: jeevaGPhotoImg, faceX: 45, faceY: 29, zoom: 1.45, ratio: 0.5825 },
  'karthikeyan p': { url: karthikeyanPhotoImg, faceX: 49, faceY: 44, zoom: 1.08, ratio: 1.0 },
  'kaushik s': { url: kaushikPhotoImg, faceX: 49, faceY: 36, zoom: 1.15, ratio: 1.0867 },
  'kavinesh r': { url: kavineshPhotoImg, faceX: 48, faceY: 30, zoom: 1.4, ratio: 0.75 },
  'kaviyarasi n': { url: kaviyarasiPhotoImg, faceX: 52, faceY: 16, zoom: 1.85, ratio: 0.7958 },
  'kishore g': { url: kishoreGPhotoImg, faceX: 50, faceY: 35, zoom: 1.15, ratio: 1.0331 },
  'kishore s': { url: kishoreSPhotoImg, faceX: 50, faceY: 29, zoom: 1.4, ratio: 0.75 },
  'kowsick s': { url: kowsickPhotoImg, faceX: 49, faceY: 34, zoom: 1.05, ratio: 0.799 },
  'meenatchisundaram v': { url: meenatchiPhotoImg, faceX: 52, faceY: 33, zoom: 1.18, ratio: 0.7625 },
  'mohamed asim a': { url: mohamedAsimPhotoImg, faceX: 50, faceY: 35, zoom: 1.05, ratio: 0.7512 },
  'mohamed bayas m': { url: mohamedBayasPhotoImg, faceX: 50, faceY: 26, zoom: 1.65, ratio: 0.75 },
  'mohamed sanu k': { url: mohamedSanuPhotoImg, faceX: 50, faceY: 39, zoom: 1.0, ratio: 0.7504 },
  'mohammed sakil a': { url: mohammedSakilPhotoImg, faceX: 50, faceY: 36, zoom: 1.12, ratio: 0.75 },
  'mohan s': { url: mohanPhotoImg, faceX: 41, faceY: 33, zoom: 1.25, ratio: 1.0 },
  'mohanambiga s': { url: mohanambigaPhotoImg, faceX: 51, faceY: 23, zoom: 1.55, ratio: 0.8482 },
  'muhammad hashim khan m': { url: hashimKhanPhotoImg, faceX: 50, faceY: 39, zoom: 1.0, ratio: 0.7504 },
  'mukila t': { url: mukilaPhotoImg, faceX: 50, faceY: 34, zoom: 1.15, ratio: 0.75 },
  'muthuraman c k': { url: muthuramanPhotoImg, faceX: 50, faceY: 33, zoom: 1.16, ratio: 0.7467 },
  'nishanth a': { url: nishanthPhotoImg, faceX: 47, faceY: 46, zoom: 1.7, ratio: 0.75 },
  'nishanth p': { url: nishanthPPhotoImg, faceX: 50, faceY: 34, zoom: 1.15, ratio: 0.7765 },
  'nivyasri b': { url: nivyasriPhotoImg, faceX: 50, faceY: 37, zoom: 1.08, ratio: 0.75 },
  'paul jevison j s': { url: paulJevisonPhotoImg, faceX: 48, faceY: 47, zoom: 1.55, ratio: 0.7127 },
  'pavithra r': { url: pavithraPhotoImg, faceX: 50, faceY: 37, zoom: 1.05, ratio: 0.9139 },
  'pooja s': { url: poojaPhotoImg, faceX: 50, faceY: 38, zoom: 1.02, ratio: 0.8003 },
  'pranav p s': { url: pranavPSPhotoImg, faceX: 50, faceY: 32, zoom: 1.15, ratio: 0.8248 },
  'pranava saai s': { url: pranavaSaaiPhotoImg, faceX: 45, faceY: 24, zoom: 1.65, ratio: 0.75 },
  'praveen kumar r': { url: praveenKumarRPhotoImg, faceX: 50, faceY: 36, zoom: 1.15, ratio: 0.7695 },
  'praveen m': { url: praveenPhotoImg, faceX: 50, faceY: 27, zoom: 1.45, ratio: 0.75 },
  'prethika b': { url: prethikaBPhotoImg, faceX: 50, faceY: 33, zoom: 1.15, ratio: 0.7076 },
  'priya s': { url: priyaPhotoImg, faceX: 48, faceY: 34, zoom: 1.15, ratio: 1.0 },
  'ragamalaviga rs': { url: ragamalavigaPhotoImg, faceX: 50, faceY: 36, zoom: 1.08, ratio: 0.6656 },
  'ragul v': { url: ragulPhotoImg, faceX: 51, faceY: 46, zoom: 1.55, ratio: 0.6656 },
  'siva subramanyam p': { url: sivaSubramanyamPhotoImg, faceX: 49, faceY: 29, zoom: 1.25, ratio: 0.75 },
  'mohamed zubair k': { url: zubairPhotoImg, faceX: 50, faceY: 35, zoom: 1.12, ratio: 0.8467 },
};

const MEMBER_NAME_ALIASES: Record<string, string> = {
  'ikhana sherin': 'ikshana sherin',
  'kaviyarasi': 'kaviyarasi n',
  'meenatchi sundharam v': 'meenatchisundaram v',
  'meenatchisundaram': 'meenatchisundaram v',
  'mohamed bayas': 'mohamed bayas m',
  'bayas': 'mohamed bayas m',
  'mohammed sanu k': 'mohamed sanu k',
  'mohammed sakil': 'mohammed sakil a',
  'sakil': 'mohammed sakil a',
  'paul jevison': 'paul jevison j s',
  'pranav ps': 'pranav p s',
  'praveen kumar': 'praveen kumar r',
  'prethika': 'prethika b',
  'priya k': 'priya s',
  'ragul': 'ragul v',
  'sivasubramaniyum': 'siva subramanyam p',
  'siva subramanyam': 'siva subramanyam p',
};

export const MEMBER_PHOTO_MAP: Record<string, string> = Object.fromEntries([
  ...Object.entries(MEMBER_PHOTO_SPECS).map(([k, spec]) => [k, spec.url]),
  ...Object.entries(MEMBER_NAME_ALIASES).map(([alias, target]) => [
    alias,
    MEMBER_PHOTO_SPECS[target].url,
  ]),
]);

const preloadedPhotoCache = new Map<string, HTMLImageElement>();
let memberPreloadStarted = false;

export function preloadMemberPhotos(): void {
  if (typeof window === 'undefined' || memberPreloadStarted) return;
  memberPreloadStarted = true;

  const uniqueUrls = Array.from(new Set(Object.values(MEMBER_PHOTO_SPECS).map((s) => s.url)));
  uniqueUrls.forEach((url) => {
    if (preloadedPhotoCache.has(url)) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = url;
    img.decode?.().catch(() => {});
    preloadedPhotoCache.set(url, img);
  });
}

export function getMemberPhotoSpec(memberName: string): MemberPhotoSpec | undefined {
  const normalized = memberName.toLowerCase().trim();
  const canonical = MEMBER_NAME_ALIASES[normalized] ?? normalized;
  return MEMBER_PHOTO_SPECS[canonical];
}

/**
 * Computes exact CSS positioning & zoom so each member's face sits centered
 * inside a portrait placeholder without ever exposing container edges.
 */
export function getMemberPortraitStyle(
  spec: MemberPhotoSpec,
  boxRatio = 0.75,
  targetY = 40
): CSSProperties {
  const coverScaleX = spec.ratio > boxRatio ? spec.ratio / boxRatio : 1;
  const coverScaleY = spec.ratio < boxRatio ? boxRatio / spec.ratio : 1;

  const rawTxCard = -(spec.faceX - 50) * coverScaleX * spec.zoom;
  const rawTyCard = targetY - (50 + (spec.faceY - 50) * coverScaleY * spec.zoom);

  const maxTxCard = Math.max(0, (coverScaleX * spec.zoom - 1) * 50);
  const maxTyCard = Math.max(0, (coverScaleY * spec.zoom - 1) * 50);

  const txCard = Math.max(-maxTxCard, Math.min(maxTxCard, rawTxCard));
  const tyCard = Math.max(-maxTyCard, Math.min(maxTyCard, rawTyCard));

  const txImg = txCard / coverScaleX;
  const tyImg = tyCard / coverScaleY;

  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${(coverScaleX * 100).toFixed(2)}%`,
    height: `${(coverScaleY * 100).toFixed(2)}%`,
    maxWidth: 'none',
    objectFit: 'cover',
    transformOrigin: '50% 50%',
    transform: `translate(calc(-50% + ${txImg.toFixed(2)}%), calc(-50% + ${tyImg.toFixed(2)}%)) scale(${spec.zoom})`,
  };
}

export type ShowcaseFilterCategory = 'All Projects' | ShowcaseCategory;

export interface ShowcaseProjectItem {
  id: string;
  indexLabel: string;
  name: string;
  category: ShowcaseCategory;
  status: string;
  description: string;
  teamMembers: string[];
  isSolo?: boolean;
  imageUrl: string;
  student: Student;
}

export const SHOWCASE_CATEGORIES: ShowcaseFilterCategory[] = [
  'All Projects',
  'Software',
  'Hardware',
  'Startup',
];

interface RawShowcaseEntry {
  id: string;
  name: string;
  category: ShowcaseCategory;
  domainCategory: Student['project']['category'];
  status: string;
  description: string;
  teamMembers: string[];
  isSolo?: boolean;
  imageUrl?: string;
}

const RAW_SHOWCASE_ENTRIES: RawShowcaseEntry[] = [
  // =========================================================================
  // SOFTWARE PROJECTS (14 from PDF + 2 Additional = 16 Total)
  // =========================================================================
  {
    id: 'sw-01',
    name: 'TrustGraph AI',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An AI-powered supply chain management system designed for MSMEs to improve supplier coordination, inventory visibility, and operational efficiency.',
    teamMembers: ['Muthuraman C K', 'Kowsick S', 'Kishore G', 'Mohanambiga S'],
    imageUrl: sw01SupplyGraphImg,
  },
  {
    id: 'sw-02',
    name: 'Voice Cloning Detection Software',
    category: 'Software',
    domainCategory: 'CyberSecurity',
    status: 'Completed',
    description:
      'A detection system that analyzes audio patterns to identify AI-generated or cloned voices and distinguish them from authentic human speech.',
    teamMembers: [
      'Muthuraman C K',
      'Kishore S',
      'Karthikeyan P',
      'Pooja S',
      'Pavithra R',
      'Pranava Saai S',
    ],
    imageUrl: sw02VoiceAcousticsImg,
  },
  {
    id: 'sw-03',
    name: 'NexusRoute-AI',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'In Progress',
    description:
      'An LLM cost optimization platform designed to reduce large language model expenses through intelligent model selection, token optimization, and efficient API usage.',
    teamMembers: ['Muthuraman C K', 'Kowsick S', 'Mohamed Asim A', 'Mohamed Zubair K'],
    imageUrl: sw03LlmRoutingImg,
  },
  {
    id: 'sw-04',
    name: 'AI-Powered Virtual Interview Platform',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An intelligent interview platform that conducts virtual interviews, evaluates candidate responses, and provides automated performance assessments.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: sw04VirtualInterviewImg,
  },
  {
    id: 'sw-05',
    name: 'Emotion Analyzer',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An AI-based system that analyzes human expressions, voice, or textual inputs to identify and interpret emotional states.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: sw05EmotionAnalyzerImg,
  },
  {
    id: 'sw-06',
    name: 'AI-Based Real-Time Cyber Threat Detection',
    category: 'Software',
    domainCategory: 'CyberSecurity',
    status: 'Completed',
    description:
      'A cybersecurity solution that continuously monitors digital activities to identify suspicious behavior, detect potential threats, and support rapid threat response.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: sw06CyberThreatImg,
  },
  {
    id: 'sw-07',
    name: 'AI-Powered Smart Logistics Platform & Real-Time Tracking',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'An intelligent logistics platform that optimizes delivery routes, monitors shipments, and provides real-time tracking and operational insights.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: sw07SmartLogisticsImg,
  },
  {
    id: 'sw-08',
    name: 'AI-Powered Plant Disease Detection',
    category: 'Software',
    domainCategory: 'BioTech',
    status: 'Completed',
    description:
      'An AI-based agricultural solution that analyzes plant images to identify diseases and help farmers detect crop health problems at an early stage.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: sw08PlantVisionImg,
  },
  {
    id: 'sw-09',
    name: 'OPTIFLOW',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An AI-powered bottleneck detection platform for MSMEs that identifies workflow inefficiencies and helps optimize business operations and productivity.',
    teamMembers: [
      'Muhammad Hashim Khan M',
      'Mohamed Sanu K',
      'Mohammed Sakil A',
      'Paul Jevison J S',
    ],
    imageUrl: sw09OptiflowImg,
  },
  {
    id: 'sw-10',
    name: 'Smart Learn',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An AI-based learning platform that supports personalized education through intelligent learning recommendations, adaptive content, and progress monitoring.',
    teamMembers: [
      'Muhammad Hashim Khan M',
      'Mohamed Sanu K',
      'Mohammed Sakil A',
      'Paul Jevison J S',
      'Ragul V',
    ],
    imageUrl: sw10SmartLearnImg,
  },
  {
    id: 'sw-11',
    name: 'AI-Powered Smart Emergency Response & Ambulance Management',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'A smart emergency management system designed to coordinate ambulance services, optimize response routes, and improve emergency response efficiency.',
    teamMembers: ['Kaushik S', 'Kishore S', 'Meenatchisundaram V', 'Kavinesh R'],
    imageUrl: sw11EmergencyDispatchImg,
  },
  {
    id: 'sw-12',
    name: 'VYBE – Responsible Social Media',
    category: 'Software',
    domainCategory: 'CyberSecurity',
    status: 'In Progress',
    description:
      'A privacy-focused social media platform that promotes responsible digital interaction through AI-powered content verification, safety monitoring, and user protection mechanisms.',
    teamMembers: ['Muhammad Hashim Khan M', 'Mohamed Sanu K', 'Nivyasri B', 'Mukila T'],
  },
  {
    id: 'sw-13',
    name: 'Student Attendance Management System',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'A digital attendance management solution that simplifies student attendance recording, monitoring, and report generation for educational institutions.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-16',
    name: 'Trust-Aware AI Agent Confidence Estimation for Reliable Decision Making',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'In Progress',
    description:
      'An intelligent framework that estimates the confidence and reliability of AI agent decisions to improve transparency, trustworthiness, and decision-making accuracy.',
    teamMembers: ['Pooja S', 'Pavithra R', 'Priya K', 'Ragamalaviga RS'],
    imageUrl: sw16AgentNexusImg,
  },
  {
    id: 'sw-17',
    name: 'Saloon Spa Management Automation',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description: 'Worker and billing and expense tracker in saloon and spa.',
    teamMembers: ['Muhammad Hashim Khan M'],
  },
  {
    id: 'sw-18',
    name: 'Sign Bridge AI',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'Used to convert sign languages into text and voice in local and regional languages.',
    teamMembers: ['Kishore S'],
  },
  {
    id: 'sw-19',
    name: 'College Complaint Management System',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'The College Complaint Management System is a web-based platform that allows students to submit complaints related to academics, infrastructure, hostels, and other college facilities. It helps college administrators assign, track, and resolve complaints efficiently while keeping students updated on their status.',
    teamMembers: ['Siva Subramanyam P', 'Jeeva G', 'Nishanth A', 'Mohamed Bayas M'],
  },
  {
    id: 'sw-20',
    name: 'BOQ – Bill of Quantities',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'ASBC BOQ – Construction Management System is an offline construction management application developed using React, Node.js, and TypeScript to prepare, manage, and track Bills of Quantities (BOQ). It provides features for product management, supplier management, document storage, BOQ creation, automatic cost calculation, and PDF printing.',
    teamMembers: ['Mohammed Sakil A'],
    isSolo: true,
  },
  {
    id: 'sw-21',
    name: 'Predictive Analytics for Cybercrime Cash Withdrawal Location Forecasting',
    category: 'Software',
    domainCategory: 'CyberSecurity',
    status: 'Completed',
    description:
      'An intelligent predictive analytics framework that analyzes cybercrime complaint data to forecast potential cash withdrawal locations in advance. It generates actionable intelligence to help law enforcement agencies identify suspicious activities and take timely, proactive action to prevent financial fraud.',
    teamMembers: [
      'Pranav P S',
      'Prethika B',
      'Nishanth P',
      'Praveen Kumar R',
      'Siva Subramanyam P',
      'Priya S',
    ],
  },
  {
    id: 'sw-22',
    name: 'AI-Based Smart Governance and Compliance Monitoring System for Coal Mines',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An AI-powered system designed to monitor coal mine operations and ensure safety, environmental, and regulatory compliance. It helps identify violations, track inspections, manage risks, and improve transparency through intelligent monitoring and automated reporting.',
    teamMembers: [
      'Pranav P S',
      'Prethika B',
      'Nishanth P',
      'Praveen Kumar R',
      'Siva Subramanyam P',
      'Priya S',
    ],
  },
  {
    id: 'sw-23',
    name: 'Daily Task Reminder System',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'A simple application that helps users organize their daily activities and set reminders for important tasks. It sends timely notifications to ensure users never miss deadlines or appointments.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-24',
    name: 'Online Quiz Application',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An interactive platform where users can participate in quizzes, answer questions, and view their scores instantly. It helps improve knowledge through practice tests and performance tracking.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-25',
    name: 'Library Management System',
    category: 'Software',
    domainCategory: 'Cloud/DevOps',
    status: 'Completed',
    description:
      'A digital platform for managing library operations, including book availability, issuing, returning, and member records. It reduces manual work and makes book management easier and faster.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-26',
    name: 'Personal Budget Management System',
    category: 'Software',
    domainCategory: 'AI/ML',
    status: 'Completed',
    description:
      'An application that helps users track their income, expenses, and savings in one place. It provides spending summaries and budget reports to encourage better financial management.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-27',
    name: 'Personal Digital Vault',
    category: 'Software',
    domainCategory: 'CyberSecurity',
    status: 'Completed',
    description:
      'A secure application that allows users to store and manage important personal documents and digital files. It protects sensitive information through authentication and secure access.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },
  {
    id: 'sw-28',
    name: 'Vinayak Healthcare',
    category: 'Software',
    domainCategory: 'BioTech',
    status: 'Completed',
    description:
      'A healthcare management application designed to help users access healthcare services, manage medical information, and keep track of appointments. It aims to make healthcare services more accessible and convenient.',
    teamMembers: ['Kaviyarasi N'],
    isSolo: true,
  },

  // =========================================================================
  // HARDWARE PROJECTS (7 from Hardware_and_Startup_Project_Descriptions.pdf)
  // =========================================================================
  {
    id: 'hw-01',
    name: 'DELBIN – Smart Waste Management System',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'Completed',
    description:
      'An integrated hardware-software waste management kiosk designed to encourage proper waste disposal and improve waste collection and management.',
    teamMembers: [
      'Kaushik S',
      'SivaSubramaniyum',
      'Mohamed Sanu K',
      'Muhammad Hashim Khan M',
    ],
    imageUrl: hw01SmartKioskImg,
  },
  {
    id: 'hw-02',
    name: 'Autonomous Delivery Robot',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'Completed',
    description:
      'A self-navigating robotic system designed to transport and deliver items autonomously with minimal human intervention.',
    teamMembers: ['Kaushik S', 'Kishore S'],
    imageUrl: hw02DeliveryRoverImg,
  },
  {
    id: 'hw-03',
    name: 'Fetal Care AI',
    category: 'Hardware',
    domainCategory: 'BioTech',
    status: 'Completed',
    description:
      'An AI-integrated healthcare monitoring solution designed to assist in monitoring fetal health and identifying potential abnormalities through relevant health parameters.',
    teamMembers: ['HijasDheen', 'Kaviyarasi N', 'Praveen M', 'Ikhana Sherin'],
    imageUrl: hw03FetalCareImg,
  },
  {
    id: 'hw-04',
    name: 'EMG-Based Wireless Controlling System (Tentative)',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'Tentative',
    description:
      'A system that uses electromyography signals generated by muscle activity to wirelessly control external devices or electronic systems.',
    teamMembers: ['Mohammed Sanu K'],
  },
  {
    id: 'hw-05',
    name: 'Safeguard Wearable Device',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'In Progress',
    description:
      'A smart wearable safety device designed to improve personal security through real-time monitoring, emergency alerts, and connected safety features.',
    teamMembers: ['Muhammad Hashim Khan M', 'Mohamed Sanu K'],
    imageUrl: hw05WearableImg,
  },
  {
    id: 'hw-06',
    name: 'Air Sense',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'In Progress',
    description:
      'An intelligent environmental monitoring system designed to measure air quality and identify changes in environmental pollution levels.',
    teamMembers: ['Muhammad Hashim Khan M', 'Mohamed Sanu K'],
  },
  {
    id: 'hw-07',
    name: 'BrailleLink',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'In Progress',
    description:
      'An assistive communication system designed to convert digital information into Braille-based output, enabling accessible one-way communication for visually impaired individuals.',
    teamMembers: ['Muhammad Hashim Khan M', 'Mohamed Sanu K'],
  },
  {
    id: 'hw-09',
    name: 'AI-Powered Smart Seed Processing Machine for Intelligent Sorting',
    category: 'Hardware',
    domainCategory: 'Robotics',
    status: 'Completed',
    description:
      'An AI-powered seed processing system that automatically identifies, classifies, and sorts seeds based on their size, shape, colour, and quality. It improves sorting accuracy, reduces manual effort, and increases efficiency in agricultural seed processing.',
    teamMembers: ['Prethika B', 'Nishanth P', 'Pranav P S', 'Praveen Kumar R'],
  },
  // =========================================================================
  // STARTUP PROJECTS
  // =========================================================================
  {
    id: 'hw-08',
    name: 'Drone Based Thin Wire Detection System',
    category: 'Startup',
    domainCategory: 'Robotics',
    status: 'In Progress',
    description:
      'The drone-based thin wire detection system is a hardware + AI project that uses a flying drone equipped with a camera and computer vision technology to identify thin wires such as electrical cables, communication lines, and other obstacles. The main purpose is to prevent drone collisions with thin wires and improve safety.',
    teamMembers: ['Siva Subramanyam P', 'Kishore S', 'Jeeva G'],
    imageUrl: hw08DroneWireImg,
  },
  {
    id: 'st-01',
    name: 'Agency Automation',
    category: 'Startup',
    domainCategory: 'Cloud/DevOps',
    status: 'Startup Concept',
    description:
      'An automation solution designed to streamline agency operations by simplifying repetitive tasks, managing workflows, and improving business productivity.',
    teamMembers: ['Muhammad Hashim Khan M'],
    isSolo: true,
    imageUrl: st01AgencyAutomationImg,
  },
  {
    id: 'st-02',
    name: 'Autonomous Delivery Robot',
    category: 'Startup',
    domainCategory: 'Robotics',
    status: 'Startup Concept',
    description:
      'A robotic delivery solution designed for automated transportation of goods within controlled environments, campuses, hospitals, and commercial spaces.',
    teamMembers: ['Kaushik S'],
    isSolo: true,
    imageUrl: hw02DeliveryRoverImg,
  },
  {
    id: 'st-03',
    name: 'Advanced Agile-Based Software Management System',
    category: 'Startup',
    domainCategory: 'Cloud/DevOps',
    status: 'Startup Concept',
    description:
      'A comprehensive software management platform designed to improve Agile project planning, sprint management, team collaboration, task tracking, and development workflows.',
    teamMembers: ['Mohan S'],
    isSolo: true,
  },
  {
    id: 'st-04',
    name: 'MediFlow – Intelligent Pharmacy Operating & Hospital Management System',
    category: 'Startup',
    domainCategory: 'BioTech',
    status: 'Startup Concept',
    description:
      'An integrated healthcare management platform designed to streamline pharmacy operations, medicine inventory, patient records, hospital administration, and healthcare workflows.',
    teamMembers: ['Mohan S'],
    imageUrl: st04MedtechHudImg,
  },
];

export const SHOWCASE_PROJECTS: ShowcaseProjectItem[] = RAW_SHOWCASE_ENTRIES.map((entry, idx) => {
  const leadName =
    entry.teamMembers.length > 0
      ? entry.isSolo
        ? `${entry.teamMembers[0]} (Solo)`
        : entry.teamMembers.join(', ')
      : `${entry.category} Track`;

  const indexLabel = String(idx + 1).padStart(2, '0');

  const student: Student = {
    id: entry.id,
    name: leadName,
    rollNumber: '',
    avatarUrl: '',
    gpa: 0,
    honors: [],
    bio: '',
    futurePlans: '',
    project: {
      id: entry.id,
      title: entry.name,
      tagline: entry.description,
      category: entry.domainCategory,
      showcaseCategory: entry.category,
      status: entry.status,
      teamMembers: entry.teamMembers,
      description: entry.description,
      technologies: [],
      metrics: '',
      githubUrl: '',
      demoUrl: '#projects',
      imageUrl: entry.imageUrl ?? '',
    },
  };

  return {
    id: entry.id,
    indexLabel,
    name: entry.name,
    category: entry.category,
    status: entry.status,
    description: entry.description,
    teamMembers: entry.teamMembers,
    isSolo: entry.isSolo,
    imageUrl: entry.imageUrl ?? '',
    student,
  };
});

export function getShowcaseCounts(items: ShowcaseProjectItem[]) {
  const software = items.filter((p) => p.category === 'Software').length;
  const hardware = items.filter((p) => p.category === 'Hardware').length;
  const startup = items.filter((p) => p.category === 'Startup').length;
  return {
    total: items.length,
    software,
    hardware,
    startup,
  };
}
