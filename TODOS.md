# TODOS.md — 툭 (Tuk) AI 스케줄러

## Phase 2 (P1 — High Priority)

### 공유 링크
- **What:** 스케줄 결과를 URL로 공유할 수 있는 기능
- **Why:** 바이럴 확산의 핵심. 카톡/SNS에 링크 하나로 공유
- **Approach:** base64로 스케줄 데이터를 URL에 인코딩 (DB 불필요)
- **Edge cases:** URL 길이 제한 (~2000자), 한글 인코딩
- **Effort:** M
- **Depends on:** Phase 1 완료

## Phase 2 (P2 — Medium Priority)

### Google Calendar .ics 내보내기
- **What:** 타임라인 결과를 .ics 파일로 다운로드하여 Google Calendar에 추가
- **Why:** 스케줄을 실제 캘린더에 반영하고 싶은 사용자 니즈
- **Approach:** ical.js 또는 직접 .ics 포맷 생성
- **Effort:** S
- **Depends on:** Phase 1 완료

### 음성 입력
- **What:** 마이크 버튼으로 음성을 텍스트로 변환하여 입력
- **Why:** "툭"의 핵심 가치("쉽게 던지기")와 완벽히 부합
- **Approach:** Web Speech API (SpeechRecognition)
- **Edge cases:** Safari 제한적 지원, 소음 환경, 한국어 인식 정확도
- **Effort:** S
- **Depends on:** Phase 1 완료

### PWA (홈 화면 설치/오프라인)
- **What:** 모바일에서 앱처럼 홈 화면에 설치, 오프라인 캐시
- **Why:** 리텐션 향상. 매일 쓰는 도구로 자리잡기 위해 필수
- **Approach:** next-pwa 라이브러리
- **Effort:** S
- **Depends on:** Phase 1 완료

## Phase 2 (P3 — Nice to Have)

### 햅틱 피드백
- **What:** 모바일 드래그&드롭 시 진동 피드백
- **Why:** 네이티브 앱 같은 촉감. PWA와 시너지
- **Approach:** navigator.vibrate API
- **Edge cases:** iOS Safari 미지원, Android만 동작
- **Effort:** S
- **Depends on:** PWA 구현

## Delight Opportunities (빠른 구현 가능)

### 예시로 채우기 버튼
- **What:** 입력창 아래에 "예시로 채우기" 버튼. 클릭 시 샘플 텍스트 자동 입력
- **Why:** 첫 사용자 온보딩. "이게 다야?" 하고 바로 체험
- **Effort:** S (10분)

### 카드 완료 체크박스
- **What:** 타임라인 카드에 체크박스 추가. 완료 시 취소선 + 완료율 표시
- **Why:** 소소한 성취감. 사용자 리텐션
- **Effort:** S (15분)

### 현재 시간 표시선
- **What:** 타임라인에 빨간 점선으로 "현재 시간" 표시
- **Why:** "다음 할 일"을 직관적으로 확인. 타임라인을 살아있게 만듦
- **Effort:** S (20분)

### 키보드 단축키
- **What:** Cmd/Ctrl+Enter → 스케줄 생성, Cmd/Ctrl+Shift+Enter → 다시 짜기
- **Why:** 파워 유저 경험 향상. 데스크톱 사용자 배려
- **Effort:** S (10분)

## Phase 3 (Future)

- 사용자 계정/로그인
- 반복 일정 학습 (ML)
- 팀 스케줄링
- 알림/리마인더
- 다중 AI 모델 지원
