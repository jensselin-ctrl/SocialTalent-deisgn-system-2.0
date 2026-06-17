import type { IconName } from "@design-system";

export interface Playbook {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  /** Whether this agent belongs to the signed-in user's "My playbooks". */
  mine?: boolean;
}

export interface PlaybookSection {
  /** Section label (Plan / Attract / Engage / Select). */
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
  },
  {
    id: "live-interview-coach",
    icon: "voice-experience",
    title: "Live interview coach",
    description: "Real-time question guidance that keeps every interview structured and fair.",
    mine: true,
  },
  {
    id: "smart-scheduler",
    icon: "calendar",
    title: "Smart scheduler",
    description: "Coordinate interview loops, rooms and reschedules without the back-and-forth.",
  },
];

/** The grouped grid of compact agent cards below the featured row. */
export const SECTIONS: PlaybookSection[] = [
  {
    label: "Plan",
    items: [
      {
        id: "market-insights-advisor",
        icon: "insights",
        title: "Market insights advisor",
        description: "Live salary benchmarks, talent availability, and competitor hiring signals — on demand.",
      },
      {
        id: "intake-meeting-record",
        icon: "podcast",
        title: "Intake meeting record",
        description: "Turn hiring-manager intake calls into a structured, signed-off brief automatically.",
        mine: true,
      },
      {
        id: "pipeline-status-reporter",
        icon: "organisation",
        title: "Pipeline status reporter",
        description: "Auto-generate hiring updates for stakeholders—no chasing required.",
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
        mine: true,
      },
      {
        id: "personalised-outreach-writer",
        icon: "hiring-helper",
        title: "Personalised outreach writer",
        description: "Write targeted, role-specific outreach that passive candidates actually respond to.",
      },
      {
        id: "day-one-sourcing-assistant",
        icon: "identify",
        title: "Day-one sourcing assistant",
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
        id: "ats-note-taker",
        icon: "preparing",
        title: "ATS note taker",
        description: "Log candidate calls and meetings directly into the ATS — no manual write-up.",
        mine: true,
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
];
