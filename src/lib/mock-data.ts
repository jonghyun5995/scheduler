import { Category } from "./types";

export interface PinnedItem {
  id: string;
  title: string;
  date: string;
  category: Category;
  description: string;
}

export interface UserProfile {
  name: string;
  avatarUrl?: string;
}

export const MOCK_PINNED_ITEMS: PinnedItem[] = [
  {
    id: "pin-1",
    title: "팀 주간 회의",
    date: "매주 월요일 10:00",
    category: "work",
    description: "주간 업무 공유 및 이슈 논의",
  },
  {
    id: "pin-2",
    title: "헬스장 운동",
    date: "매주 수/금 19:00",
    category: "exercise",
    description: "상체/하체 번갈아 루틴",
  },
  {
    id: "pin-3",
    title: "독서 모임",
    date: "매주 토요일 14:00",
    category: "social",
    description: "이번 달 책: 원씽",
  },
];

export const MOCK_USER: UserProfile = {
  name: "사용자",
};

export const SAMPLE_INPUT_TEXT =
  "아침 운동 1시간, 팀 미팅 10시, 점심, 오후 집중 코딩 3시간, 저녁 요가 30분, 독서 1시간";

export const ONBOARDING_EXAMPLES: { label: string; text: string }[] = [
  {
    label: "학생의 하루",
    text: "아침 운동 30분, 오전 수업 2개, 점심, 도서관에서 과제 2시간, 스터디 모임 4시, 저녁 먹고 독서",
  },
  {
    label: "직장인의 하루",
    text: "출근 전 러닝 30분, 10시 팀 미팅, 오전 집중 코딩, 점심, 오후 기획안 작성, 1on1 미팅 4시, 퇴근 후 요가",
  },
  {
    label: "주말 계획",
    text: "늦잠, 브런치 카페, 넷플릭스 좀 보다가 오후에 친구 만나기, 저녁은 집에서 요리해먹기, 독서",
  },
];
