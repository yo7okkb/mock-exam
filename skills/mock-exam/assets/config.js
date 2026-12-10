// 문제지와 해설지가 함께 쓰는 시험 정보. 회차마다 이 파일만 고치면 된다.
var EXAM = {
  brand: "실전 모의고사",              // 머리말·꼬리말·저작권 줄에 들어가는 이름
  year: 2026,                        // 학년도
  term: "2학기",
  round: 1,                          // 제 n 회
  purpose: "2학기 기말고사 대비",     // 머리 표 둘째 줄 괄호 안
  month: 12,
  period: "3교시",
  subject: "과목명",                 // 과목명
  subjectBreak: "",                  // 머리 표에서 두 줄로 보일 때 (없으면 subject)
  grade: 2,
  classes: "1 ~ 9반",
  track: "선택",                      // 선택 / 공통 등. 없으면 ""
  header: "table",                    // "table" = 학교 머리 표 + 유의 사항, "title" = 큰 제목(titleText 또는 brand)만
  maxPerCol: 3,      // 한 단 최대 문항 수(한 쪽 최대 6). 0이면 제한 없음. 어려운 문항은 .q에 data-solo → 한 단 혼자
  spread: true,      // 단에 남는 공간을 문항 아래마다 고르게 나눔(풀이 공간)
  notices: [                          // 머리 표 아래 유의 사항. {mc}{mcPts}{es}{esPts}{total}는 자동으로 채워진다
    "OMR 답안지에 컴퓨터용 사인펜으로 인적 사항을 바르게 쓰고, 답을 정확히 마킹하시오.",
    "단답형, 서술형 : OMR 답안지의 서답형 답란에 답을 검정색 볼펜으로 기입하시오.",
    "선택형 {mc}문항({mcPts}점), 서술형 {es}문항({esPts}점), 총점 : {total}점 만점<br>배점은 각 문항에 표시되어 있음."
  ]
};
