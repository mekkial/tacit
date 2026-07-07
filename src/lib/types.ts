export type MeetingSegmentData = {
  id: string;
  speakerLabel: string;
  startMs: number;
  endMs: number;
  text: string;
};

export type ActionItemData = {
  id: string;
  text: string;
  assignee: string | null;
  dueDate: string | null;
  status: "open" | "done";
};

export type MeetingSummaryData = {
  summary: string;
  keyPoints: string[];
  decisions: string[];
} | null;

export type MeetingData = {
  id: string;
  title: string;
  status: string;
  error: string | null;
  durationSeconds: number | null;
  createdAt: string;
  segments: MeetingSegmentData[];
  summary: MeetingSummaryData;
  actionItems: ActionItemData[];
};
