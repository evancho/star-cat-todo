export interface CatTheme {
  id: string;
  /** 貓咪名稱 */
  name: string;
  /** 稱號 */
  title: string;
  /** 解鎖價格（⭐）；0 = 預設解鎖 */
  price: number;
  bg: string;
  primary: string;
  text: string;
  /** 完成台詞 */
  line: string;
  /** 角色圖路徑集中於此，方便之後替換圖片 */
  idleImg: string;
  doneImg: string;
  /** 首頁貓咪在狀態卡左側還是右側 */
  statusSide: "left" | "right";
  /** 稱號是否直排在狀態卡左側（冒險橘貓專屬版面） */
  titleVertical: boolean;
}

const base = import.meta.env.BASE_URL || "/";

export const TEXT_COLOR = "#3E3552";

export const THEMES: CatTheme[] = [
  {
    id: "starlight",
    name: "星光黑貓",
    title: "魔法師",
    price: 0,
    bg: "#F9F6FF",
    primary: "#9E87DB",
    text: TEXT_COLOR,
    line: "魔法完成了！選個小獎賞吧",
    idleImg: `${base}cats/blackcat-idle.png`,
    doneImg: `${base}cats/blackcat-done.png`,
    statusSide: "left",
    titleVertical: false,
  },
  {
    id: "adventure",
    name: "冒險橘貓",
    title: "冒險家",
    price: 300,
    bg: "#FFF8EE",
    primary: "#F79B5C",
    text: TEXT_COLOR,
    line: "冒險辛苦了！換個獎勵吧",
    idleImg: `${base}cats/orangecat-idle.png`,
    doneImg: `${base}cats/orangecat-done.png`,
    statusSide: "right",
    titleVertical: true,
  },
  {
    id: "dumpling",
    name: "糰子三花貓",
    title: "小園丁",
    price: 300,
    bg: "#FFFBF2",
    primary: "#78C29B",
    text: TEXT_COLOR,
    line: "慢慢來也很棒！換份小確幸",
    idleImg: `${base}cats/calico-idle.png`,
    doneImg: `${base}cats/calico-done.png`,
    statusSide: "left",
    titleVertical: false,
  },
  {
    id: "mochi",
    name: "麻糬布偶貓",
    title: "小管家",
    price: 300,
    bg: "#FFF8FA",
    primary: "#F49AB8",
    text: TEXT_COLOR,
    line: "今天也超棒！挑個禮物寵自己",
    idleImg: `${base}cats/ragdoll-idle.png`,
    doneImg: `${base}cats/ragdoll-done.png`,
    statusSide: "left",
    titleVertical: false,
  },
  {
    id: "tuxedo",
    name: "燕尾賓士貓",
    title: "侍者",
    price: 300,
    bg: "#F6F3EE",
    primary: "#4E4A5C",
    text: TEXT_COLOR,
    line: "招待完成了！挑份點心吧",
    idleImg: `${base}cats/tuxedocat-idle.png`,
    doneImg: `${base}cats/tuxedocat-done.png`,
    statusSide: "left",
    titleVertical: false,
  },
  {
    id: "powder",
    name: "雪板白貓",
    title: "滑雪客",
    price: 300,
    bg: "#FFF6F3",
    primary: "#E24B45",
    text: TEXT_COLOR,
    line: "滑完一趟！休息一下吧",
    idleImg: `${base}cats/snowcat-idle.png`,
    doneImg: `${base}cats/snowcat-done.png`,
    statusSide: "left",
    titleVertical: false,
  },
];

export function themeById(id: string): CatTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}