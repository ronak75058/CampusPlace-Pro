/* ==========================================================================
   js/data.js — Kanban Stages, Storage Keys & Seed Data (DEFAULT_STATE)
   ========================================================================== */

const STAGES = [
  { key: 'WISHLIST', label: 'Wishlist', border: 'border-slate-500', badge: 'bg-slate-800 text-slate-300' },
  { key: 'APPLIED', label: 'Applied', border: 'border-sky-500', badge: 'bg-sky-500/20 text-sky-300' },
  { key: 'OA', label: 'Online Test', border: 'border-amber-500', badge: 'bg-amber-500/20 text-amber-300' },
  { key: 'INTERVIEW', label: 'Interview', border: 'border-purple-500', badge: 'bg-purple-500/20 text-purple-300' },
  { key: 'OFFER', label: 'Offer', border: 'border-emerald-500', badge: 'bg-emerald-500/20 text-emerald-300' },
  { key: 'REJECTED', label: 'Rejected', border: 'border-rose-500', badge: 'bg-rose-500/20 text-rose-300' }
];

const STORAGE_KEY = 'campusplace_pro_state_v2';
const THEME_KEY = 'campusplace_pro_theme';

const DEFAULT_STATE = {
  activeStudentId: 1,
  drives: [
    { id: 1, companyName: 'Atlassian', roleTitle: 'SDE-1 (Backend)', ctcLpa: 24.5, minCgpa: 7.5, branches: ['CSE', 'CSE-DS', 'IT'], location: 'Bengaluru', driveDate: '2026-12-18' },
    { id: 2, companyName: 'Fractal Analytics', roleTitle: 'Data Scientist', ctcLpa: 14.5, minCgpa: 7.0, branches: ['CSE', 'CSE-DS', 'IT', 'ECE'], location: 'Gurugram', driveDate: '2026-12-21' },
    { id: 3, companyName: 'NVIDIA', roleTitle: 'Systems Software Engineer', ctcLpa: 26.0, minCgpa: 8.2, branches: ['CSE', 'ECE'], location: 'Pune', driveDate: '2026-12-27' }
  ],
  students: [
    {
      id: 1,
      rollNo: '2300321540194',
      name: 'Tarun Baghel',
      branch: 'CSE-DS',
      cgpa: 8.72,
      domain: 'Data Science & Backend Engineering',
      resumes: [
        { id: 11, label: 'SDE_Java_Backend_v3', targetRole: 'Software Engineer', skills: 'Java 21, Spring Boot, DSA, SQL', fileUrl: 'https://drive.google.com' },
        { id: 12, label: 'Data_Science_ML_v2', targetRole: 'Data Scientist', skills: 'Python, Pandas, Scikit-Learn, PCA, SQL', fileUrl: 'https://drive.google.com' }
      ],
      applications: [
        {
          id: 1001, companyName: 'Atlassian', roleTitle: 'SDE-1 (Backend)', ctcLpa: 24.5, location: 'Bengaluru',
          status: 'OFFER', portalSource: 'Campus Drive', resumeId: 11,
          notes: [
            { id: 1, roundName: 'Coding OA', roundDate: '2026-11-19', outcome: 'Cleared', selfRating: 5, questionsAsked: '3 Graph & Dynamic Programming problems in Java.' },
            { id: 2, roundName: 'Low-Level Design', roundDate: '2026-11-26', outcome: 'Offer Extended', selfRating: 5, questionsAsked: 'Thread-safe Token Bucket Rate Limiter + SQL indexing.' }
          ]
        },
        {
          id: 1002, companyName: 'Razorpay', roleTitle: 'Software Engineer', ctcLpa: 18.0, location: 'Bengaluru',
          status: 'INTERVIEW', portalSource: 'Referral', resumeId: 11,
          notes: [
            { id: 3, roundName: 'Technical Round 1', roundDate: '2026-12-03', outcome: 'Shortlisted', selfRating: 4, questionsAsked: 'Sliding Window, Prefix Sums, and REST API idempotency.' }
          ]
        },
        {
          id: 1003, companyName: 'Fractal Analytics', roleTitle: 'Data Scientist', ctcLpa: 14.5, location: 'Gurugram',
          status: 'OA', portalSource: 'Campus Drive', resumeId: 12, notes: []
        }
      ]
    },
    {
      id: 2,
      rollNo: '2300321540152',
      name: 'Ronak Deshwal',
      branch: 'CSE-DS',
      cgpa: 8.45,
      domain: 'Full-Stack & Cloud Engineering',
      resumes: [
        { id: 21, label: 'FullStack_React_Node_v2', targetRole: 'Full-Stack Developer', skills: 'React, Node.js, AWS, PostgreSQL', fileUrl: 'https://drive.google.com' }
      ],
      applications: [
        {
          id: 2001, companyName: 'Flipkart', roleTitle: 'SDE-1', ctcLpa: 21.0, location: 'Bengaluru',
          status: 'OFFER', portalSource: 'Campus Drive', resumeId: 21,
          notes: [
            { id: 4, roundName: 'Machine Coding Round', roundDate: '2026-11-28', outcome: 'Cleared', selfRating: 5, questionsAsked: 'Built an in-memory Ride Sharing matcher in 90 mins.' }
          ]
        },
        {
          id: 2002, companyName: 'Amazon', roleTitle: 'Cloud Support Associate', ctcLpa: 15.5, location: 'Hyderabad',
          status: 'INTERVIEW', portalSource: 'Off-Campus', resumeId: 21, notes: []
        }
      ]
    },
    {
      id: 3,
      rollNo: '2300320100089',
      name: 'Ananya Verma',
      branch: 'CSE',
      cgpa: 9.12,
      domain: 'Systems & AI Engineering',
      resumes: [
        { id: 31, label: 'AI_Systems_v4', targetRole: 'ML Engineer', skills: 'PyTorch, C++, CUDA, Distributed Systems', fileUrl: 'https://drive.google.com' }
      ],
      applications: [
        {
          id: 3001, companyName: 'Google', roleTitle: 'Software Engineer', ctcLpa: 32.0, location: 'Hyderabad',
          status: 'OFFER', portalSource: 'Off-Campus', resumeId: 31, notes: []
        }
      ]
    },
    {
      id: 4,
      rollNo: '2300320130041',
      name: 'Rohan Kulkarni',
      branch: 'IT',
      cgpa: 7.85,
      domain: 'Backend & DevOps',
      resumes: [
        { id: 41, label: 'Backend_Java_v1', targetRole: 'Backend Developer', skills: 'Java, Spring, Docker, MySQL', fileUrl: 'https://drive.google.com' }
      ],
      applications: [
        {
          id: 4001, companyName: 'ZS Associates', roleTitle: 'Decision Analytics Associate', ctcLpa: 13.65, location: 'Pune',
          status: 'OA', portalSource: 'Campus Drive', resumeId: 41, notes: []
        }
      ]
    },
    {
      id: 5,
      rollNo: '2300320310027',
      name: 'Sneha Nair',
      branch: 'ECE',
      cgpa: 8.15,
      domain: 'Embedded & Software Systems',
      resumes: [
        { id: 51, label: 'Embedded_Cpp_v2', targetRole: 'Firmware / SDE', skills: 'C, C++, RTOS, Python', fileUrl: 'https://drive.google.com' }
      ],
      applications: []
    }
  ]
};
