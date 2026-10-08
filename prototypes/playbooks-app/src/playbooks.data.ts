import type { IconName } from "@design-system";

export interface Playbook {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  /** Whether this agent belongs to the signed-in user's "My playbooks". */
  mine?: boolean;
  /** Card position in the "My playbooks" view (Figma 456:12451). */
  mineOrder?: number;
}

export interface PlaybookSection {
  /** Section label (Plan / Attract / Engage / Select / Close). */
  label: string;
  items: Playbook[];
}

/** The three highlighted agents shown as large featured cards. */
export const FEATURED: Playbook[] = [
  {
    id: "job-post-generator",
    icon: "edit-pencil",
    title: "Job post generator",
    description: "Instantly produce market-ready job posts for any new intake or req raised.",
    mine: true,
    mineOrder: 1,
  },
  {
    id: "live-interview-coach",
    icon: "voice-experience",
    title: "Live interview coach",
    description: "Real-time question guidance that keeps every interview structured and fair.",
    mine: true,
    mineOrder: 4,
  },
  {
    id: "smart-scheduler",
    icon: "calendar",
    title: "Smart scheduler",
    description: "Coordinate interview loops, rooms and reschedules without the back-and-forth.",
    mine: true,
    mineOrder: 3,
  },
];

/** The grouped grid of compact agent cards below the featured row. */
export const SECTIONS: PlaybookSection[] = [
  {
    label: "Plan",
    items: [
      {
        id: "market-insights-agent",
        icon: "insights",
        title: "Market insights agent",
        description: "Live salary benchmarks, talent availability, and competitor hiring signals — on demand.",
      },
      {
        id: "intake-call-coach",
        icon: "podcast",
        title: "Intake call coach",
        description: "Get live guidance and turn intake calls into approved briefs automatically.",
      },
      {
        id: "pipeline-status-reporter",
        icon: "organisation",
        title: "Pipeline status reporter",
        description: "Auto-generate hiring status updates for every stakeholder without chasing data.",
      },
    ],
  },
  {
    label: "Attract",
    items: [
      {
        id: "job-post-generator-attract",
        icon: "edit-pencil",
        title: "Job post generator",
        description: "Instantly produce market-ready job posts for any new intake or req raised.",
      },
      {
        id: "personalised-outreach-writer",
        icon: "hiring-helper",
        title: "Personalised outreach writer",
        description: "Write targeted, role-specific outreach that passive candidates actually respond to.",
        mine: true,
        mineOrder: 2,
      },
      {
        id: "day-one-sourcing-kit",
        icon: "identify",
        title: "Day-one sourcing kit",
        description: "Launch every search with a sourcing plan, channel mix, and first Boolean strings ready.",
      },
    ],
  },
  {
    label: "Engage",
    items: [
      {
        id: "hm-cover-note-generator",
        icon: "article",
        title: "HM cover note generator",
        description: "Structured candidate summaries that give hiring managers everything they need.",
      },
      {
        id: "smart-scheduler-engage",
        icon: "calendar",
        title: "Smart scheduler",
        description: "Coordinate interview loops, rooms and reschedules without the back-and-forth.",
      },
      {
        id: "ats-auto-note",
        icon: "preparing",
        title: "ATS auto-note",
        description: "Log candidate calls and meetings directly into the ATS — no manual write-up.",
      },
    ],
  },
  {
    label: "Select",
    items: [
      {
        id: "hm-feedback-chaser",
        icon: "feedback",
        title: "HM feedback chaser",
        description: "Automatically chase interviewers for feedback until every scorecard is complete.",
      },
      {
        id: "interview-kit-generator",
        icon: "admin-2-0",
        title: "Interview kit generator",
        description: "Structured questions, scorecards and guides generated from any requisition.",
      },
      {
        id: "live-interview-coach-select",
        icon: "voice-experience",
        title: "Live interview coach",
        description: "Real-time question guidance that keeps every interview structured and fair.",
      },
    ],
  },
  {
    label: "Close",
    items: [
      {
        id: "candidate-evidence-mapper",
        icon: "audit-logs",
        title: "Candidate evidence mapper",
        description: "Gather interview evidence in one structured grid for fair, defensible hiring decisions.",
      },
      {
        id: "rejection-drafter",
        icon: "xapi",
        title: "Rejection drafter",
        description: "Generate personalised rejection emails with constructive, actionable feedback.",
      },
      {
        id: "hiring-decision-documenter",
        icon: "hiring-decision-documenter",
        title: "Hiring decision documenter",
        description: "Close the req with a clear record of the whole process without additional admin.",
      },
    ],
  },
];
