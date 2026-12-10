import { Student, Achievement } from '../types';

export const CLASS_STUDENTS: Student[] = [
  {
    id: 's1',
    name: 'Aarav Sharma',
    rollNumber: 'CS2026001',
    avatarUrl: '',
    gpa: 3.98,
    honors: ['Summa Cum Laude', 'Best Capstone Project Award', 'ACM Gold Medalist'],
    bio: 'Specializing in Distributed Systems and Autonomous Neural Networks. Passionate about fault-tolerant edge computing.',
    futurePlans: 'Joining OpenAI as Research Engineer & pursuing MS in CS.',
    project: {
      id: 'p1',
      title: 'NeuroMesh: Decentralized Edge AI Swarm',
      tagline: 'Resilient multi-agent federated learning across edge IoT devices without central servers.',
      category: 'AI/ML',
      showcaseCategory: 'Software',
      status: 'Research Prototype',
      description: 'NeuroMesh allows resource-constrained edge devices to collaboratively train transformer models with zero data leakage using zero-knowledge proofs and homomorphic encryption.',
      technologies: ['PyTorch', 'Rust', 'WebAssembly', 'libp2p', 'Kubernetes'],
      metrics: '42% lower training latency · 99.4% privacy retention',
      githubUrl: 'https://github.com/apex-2026/neuromesh',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_neuromesh_edge_ai_1796747357984.jpg',
      aiSummary: 'A groundbreaking federated learning architecture that redefines distributed AI safety on resource-constrained edge hardware.'
    }
  },
  {
    id: 's2',
    name: 'Elena Rostova',
    rollNumber: 'CS2026002',
    avatarUrl: '',
    gpa: 3.95,
    honors: ['Magna Cum Laude', 'IEEE Cyber Security Innovator', 'Dean’s List All 8 Semesters'],
    bio: 'Cybersecurity researcher with a focus on post-quantum cryptographic primitives and zero-trust protocol verification.',
    futurePlans: 'Cryptography Research Scientist at Google Project Zero.',
    project: {
      id: 'p2',
      title: 'QuantumShield: Post-Quantum TLS 1.4',
      tagline: 'Lattice-based encryption tunnel resistant to quantum decryption attacks.',
      category: 'CyberSecurity',
      showcaseCategory: 'Software',
      status: 'Verified Protocol',
      description: 'QuantumShield implements NIST-standardized lattice-based key encapsulation mechanisms into standard TLS handshakes with minimal CPU overhead.',
      technologies: ['C++20', 'OpenSSL', 'Kyber-1024', 'eBPF', 'Go'],
      metrics: '<1.2ms handshake overhead · 256-bit quantum security',
      githubUrl: 'https://github.com/apex-2026/quantum-shield',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_quantum_shield_tls_1796747359025.jpg',
      aiSummary: 'Future-proofs secure internet communications against quantum computing threats with blistering speed and elegance.'
    }
  },
  {
    id: 's3',
    name: 'Marcus Chen',
    rollNumber: 'CS2026003',
    avatarUrl: '',
    gpa: 3.92,
    honors: ['Robotics Society President', 'RoboCup World Champion 2025'],
    bio: 'Mechatronics engineer building agile quadrupedal robots for disaster response and planetary exploration.',
    futurePlans: 'Robotics Software Lead at Boston Dynamics.',
    project: {
      id: 'p3',
      title: 'TitanDog: Biomimetic Quadruped Navigation',
      tagline: 'Autonomous terrain adaptation and reinforcement learning locomotion in unstructured debris.',
      category: 'Robotics',
      showcaseCategory: 'Hardware',
      status: 'Hardware Prototype',
      description: 'TitanDog combines proprioceptive feedback with LiDAR-inertial SLAM to traverse collapsed architectural ruins without prior maps.',
      technologies: ['ROS2', 'C++', 'Isaac Sim', 'CUDA', 'Python'],
      metrics: '3.8x traversal stability on uneven rubble slopes',
      githubUrl: 'https://github.com/apex-2026/titandog-slam',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_titandog_robotics_1796747359300.jpg',
      aiSummary: 'An engineering marvel enabling rescue robots to navigate treacherous environments with unprecedented biological agility.'
    }
  },
  {
    id: 's4',
    name: 'Priya Patel',
    rollNumber: 'CS2026004',
    avatarUrl: '',
    gpa: 3.97,
    honors: ['Summa Cum Laude', 'Bioinformatics Research Fellow', 'NIH Scholar'],
    bio: 'Bridging computational biology and deep learning to accelerate targeted drug discovery and protein folding simulations.',
    futurePlans: 'PhD in Computational Biology at Stanford University.',
    project: {
      id: 'p4',
      title: 'BioFold X: Generative Enzyme Designer',
      tagline: 'Diffusion models for de novo enzyme generation with high catalytic specificity.',
      category: 'BioTech',
      showcaseCategory: 'Software',
      status: 'Validated Pipeline',
      description: 'BioFold X predicts 3D structures and functional properties of engineered proteins optimized for breaking down complex microplastics in oceanic currents.',
      technologies: ['Python', 'PyTorch Lightning', 'BioPython', 'AlphaFold API', 'FastAPI'],
      metrics: '1,200 viable plastic-degrading enzymes in 48 hours',
      githubUrl: 'https://github.com/apex-2026/biofold-x',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_biofold_enzyme_1796747358596.jpg',
      aiSummary: 'Harnesses generative AI to create life-saving enzymes capable of neutralizing environmental plastic pollution.'
    }
  },
  {
    id: 's5',
    name: 'Liam O’Connor',
    rollNumber: 'CS2026005',
    avatarUrl: '',
    gpa: 3.89,
    honors: ['Cloud Native Ambassador', 'CNCF Maintainer Award'],
    bio: 'Distributed cloud architect obsessed with ultra-low latency serverless runtimes and green energy data centers.',
    futurePlans: 'Senior Infrastructure Engineer at Cloudflare.',
    project: {
      id: 'p5',
      title: 'AetherServer: Carbon-Aware Serverless Mesh',
      tagline: 'Dynamic workload routing to green-energy powered edge cloud regions.',
      category: 'Cloud/DevOps',
      showcaseCategory: 'Software',
      status: 'Deployed Cluster',
      description: 'AetherServer orchestrates microservices by monitoring real-time grid carbon intensity across 40 global regions, routing compute tasks to wind and solar datacenters.',
      technologies: ['Go', 'Kubernetes', 'Envoy', 'Prometheus', 'GraphQL'],
      metrics: '58% carbon footprint reduction across test clusters',
      githubUrl: 'https://github.com/apex-2026/aetherserver',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_aetherserver_cloud_1796747360503.jpg',
      aiSummary: 'Pioneers green cloud computing by dynamically matching serverless workloads with renewable energy availability.'
    }
  },
  {
    id: 's6',
    name: 'Sofia Valenzuela',
    rollNumber: 'CS2026006',
    avatarUrl: '',
    gpa: 3.94,
    honors: ['Quantum Computing Grant Winner', 'ACM Student Research Competition 1st Place'],
    bio: 'Quantum algorithm developer exploring error correction codes and variational quantum eigensolvers for chemical simulation.',
    futurePlans: 'Quantum Algorithm Researcher at IBM Quantum.',
    project: {
      id: 'p6',
      title: 'Q-Sim: Fault-Tolerant Quantum Circuit Emulator',
      tagline: 'High-performance stabilizer simulator supporting 100+ noisy qubits on classical hardware.',
      category: 'Quantum',
      showcaseCategory: 'Software',
      status: 'Open Release',
      description: 'Q-Sim enables quantum programmers to benchmark surface code error correction and fault-tolerant logical gate fidelity prior to deploying on physical QPUs.',
      technologies: ['C++20', 'Python', 'Qiskit', 'OpenMP', 'NumPy'],
      metrics: '10x faster throughput for 128-qubit entangled states',
      githubUrl: 'https://github.com/apex-2026/qsim-engine',
      demoUrl: '#projects',
      imageUrl: '/src/assets/images/project_qsim_quantum_1796747360078.jpg',
      aiSummary: 'Empowers quantum software engineers with blistering simulation speeds for fault-tolerant error correction codes.'
    }
  }
];

export const CLASS_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'a1',
    title: 'ACM ICPC World Finals Finalist',
    studentName: 'Aarav Sharma & Marcus Chen',
    category: 'Competitive Programming',
    date: 'March 2026',
    description: 'Secured 4th place globally among 14,000 collegiate programming teams in solving complex algorithmic challenges.',
    iconName: 'Trophy'
  },
  {
    id: 'a2',
    title: 'IEEE Best Paper Award',
    studentName: 'Elena Rostova',
    category: 'Security Research',
    date: 'January 2026',
    description: 'Published groundbreaking research on post-quantum key exchange resilience in the IEEE Symposium on Security and Privacy.',
    iconName: 'Award'
  },
  {
    id: 'a3',
    title: 'DARPA SubT Challenge Innovation Prize',
    studentName: 'Marcus Chen',
    category: 'Autonomous Robotics',
    date: 'November 2025',
    description: 'Demonstrated autonomous quadruped swarm mapping in subterranean tunnels with zero human intervention.',
    iconName: 'Zap'
  },
  {
    id: 'a4',
    title: 'National Biotech Hackathon Grand Prize',
    studentName: 'Priya Patel',
    category: 'Computational Biology',
    date: 'February 2026',
    description: 'Engineered an open-source AI platform for predicting binding affinity of anti-cancer therapeutic molecules.',
    iconName: 'Sparkles'
  }
];
