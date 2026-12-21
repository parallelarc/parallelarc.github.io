import { ABOUT_CONTENT } from "./about";
import { CONTACT_CONTENT } from "./contact";
import { FOX_CONTENT } from "./fox";
import { PROJECTS_CONTENT } from "./projects";
import { USES_CONTENT } from "./uses";
import type {
  AboutContent,
  ContactContent,
  FoxContent,
  ProjectsContent,
  UsesContent,
  UsesItem,
  WelcomeContent,
} from "./types";
import { WELCOME_CONTENT } from "./welcome";

/**
 * Browse 模式中文个人内容。
 * 所有自我介绍、项目描述、联系方式和图片文案都集中在这里，方便直接审阅和修改。
 */

export const WELCOME_CONTENT_ZH: WelcomeContent = {
  ...WELCOME_CONTENT,
  headline: "AI 的朋友",
  intro: "欢迎来到我的个人主页。",
  philosophy: "我喜欢哲学和游戏；相比移居火星，我更希望实现赛博飞升。",
};

export const ABOUT_CONTENT_ZH: AboutContent = {
  ...ABOUT_CONTENT,
  introPrefix: "我是",
  introSuffix: "",
  paragraphs: [
    "现在是能源量化公司的算法与基建架构师，负责搭建下一代自动化交易系统。",
    "曾是清华叉院研究员，也曾与小米汽车、理想汽车和地平线合作。",
  ],
};

const PROJECT_IMAGE_ALT_ZH: Record<string, string> = {
  husky: "雪地里坐在 Vbot 身旁的狗狗",
  labrador: "草地上坐在 Vbot 身旁的狗狗",
  peafowl: "摆满毛绒玩偶的店门口",
  branchestower: "枯枝掩映下池塘对岸的建筑",
  deer: "雪林间站在 Vbot 身旁的小鹿",
  dessert: "甜品台与印有 Vbot 标志的饼干",
  marmot: "室内围栏里站立的土拨鼠",
  staff: "站在「Staff」铭牌旁的狗狗",
  avatar: "雪地里与两人同框的 Vbot，下方屏幕同步显示着同一画面",
};

const PROJECT_GROUP_TITLE_ZH: Record<string, string> = {
  "snow-companions": "雪中同行",
  "friends-met": "散步遇见的伙伴",
  "behind-the-scenes": "幕后花絮",
};

const PROJECT_DESC_ZH: Record<number, string> = {
  1: "我的开源个人网站，启发自 Claude Code。内置 GitHub Issues 博客、相册与 Steam 游戏墙，记录了一些思考。",
  2: "Vbot 是面向家庭与户外生活的机器宠物。2025 年的北京初雪，它在紫玉山庄遇见了许多朋友。",
  3: "Jarvis 旨在为个人 AI 助手探索新的交互形态。眼下，还没用到 AI。",
  4: "《空洞骑士》里有一只维修虫，总会默默修好被玩家打坏的圣巢路牌。受这份令人安心的陪伴启发，这位自托管的朋友会在你召唤它时，自动审查 PR 里的漏洞，解决项目的 Issue。",
};

export const PROJECTS_CONTENT_ZH: ProjectsContent = {
  intro: "泥上偶然留指爪，鸿飞那复计东西。",
  images: PROJECTS_CONTENT.images.map(image => ({
    ...image,
    alt: PROJECT_IMAGE_ALT_ZH[image.id] ?? image.alt,
  })),
  items: PROJECTS_CONTENT.items.map(item => ({
    ...item,
    desc: PROJECT_DESC_ZH[item.id] ?? item.desc,
    albumGroups: item.albumGroups?.map(group => ({
      ...group,
      title: PROJECT_GROUP_TITLE_ZH[group.id] ?? group.title,
    })),
  })),
};

export const CONTACT_CONTENT_ZH: ContactContent = {
  intro: "欢迎来信，或在以下平台找到我",
  items: CONTACT_CONTENT.items.map(item => {
    if (item.kind === "email") {
      return { ...item, title: "邮箱", desc: "发邮件给我" };
    }
    if (item.kind === "xiaohongshu") {
      return { ...item, title: "小红书" };
    }
    if (item.kind === "steam") {
      return {
        ...item,
        gallery: item.gallery?.map(image => ({
          ...image,
          alt: "Steam 游戏库拼图",
        })),
      };
    }
    return item;
  }),
};

const FOX_PHOTO_ZH: Record<string, { alt: string; caption: string }> = {
  "fox-01": { alt: "粉色樱花树下微笑的赤狐", caption: "樱花微笑" },
  "fox-02": { alt: "仰望飘落雪花的毛绒赤狐", caption: "接雪花" },
  "fox-03": { alt: "蜷缩成一团安静熟睡的赤狐", caption: "午后小憩" },
  "fox-04": { alt: "托着下巴犯困的赤狐特写", caption: "休眠模式" },
  "fox-05": { alt: "从雪地里笔直仰望镜头的毛绒赤狐", caption: "戳戳鼻尖" },
  "fox-06": { alt: "在新雪里欢腾扑跳的三只狐狸", caption: "雪地飞扑小队" },
  "fox-07": { alt: "在白雪上蜷成温暖圆球的赤狐", caption: "肉桂卷" },
  "fox-08": { alt: "闭着眼微笑的圆滚滚毛绒赤狐", caption: "蓬松拉满" },
  "fox-09": { alt: "在雪地里微笑的纯白北极狐", caption: "雪云微笑" },
  "fox-10": { alt: "笑得眯起眼睛的开心赤狐", caption: "纯粹快乐" },
  "fox-11": { alt: "从雪坡后探出头张望的北极狐", caption: "潜行模式" },
  "fox-12": { alt: "从雪洞里探出脑袋的赤狐", caption: "探头张望" },
  "fox-13": { alt: "好奇歪着头的奶白色毛绒狐狸", caption: "歪头杀" },
  "fox-14": { alt: "从厚厚白雪里露头的赤狐", caption: "躲猫猫" },
  "fox-15": { alt: "立于雾霭冬林中的白色北极狐", caption: "冬日精灵" },
  "fox-16": { alt: "被揉着蓬松脸颊、咧嘴笑的赤狐", caption: "揉脸颊" },
  "fox-17": { alt: "在雪地里举起一只爪子的赤狐", caption: "打个招呼" },
  "fox-18": { alt: "落满雪花、凝望飞雪的赤狐", caption: "雪绒外套" },
  "fox-19": { alt: "探身向前、有着金色眼眸的毛绒白狐", caption: "金色眼眸" },
  "fox-20": { alt: "在如镜池塘边饮水的赤狐", caption: "镜水浅酌" },
  "fox-21": { alt: "踏过平静水面、映出清晰倒影的赤狐", caption: "踏水而行" },
  "fox-22": { alt: "雪地飞扑时跃在半空的赤狐", caption: "凌空飞扑" },
  "fox-23": { alt: "在雪岸边依偎取暖的两只赤狐", caption: "温暖相伴" },
  "fox-24": { alt: "金色阳光下揣着爪子打盹的毛绒赤狐", caption: "暖阳打盹" },
};

export const FOX_CONTENT_ZH: FoxContent = {
  title: "狐狸画廊",
  intro: "一处温暖的狐狸窝——蓬松的尾巴、敏锐的耳朵，与安静的陪伴。",
  photos: FOX_CONTENT.photos.map(photo => ({
    ...photo,
    alt: FOX_PHOTO_ZH[photo.id]?.alt ?? photo.alt,
    caption: FOX_PHOTO_ZH[photo.id]?.caption ?? photo.caption,
  })),
};

const USES_CATEGORY_TITLE_ZH: Record<string, string> = {
  hardware: "硬件",
  peripherals: "外设",
  software: "软件",
  "board-games": "桌游",
  figures: "老婆",
};

const USES_ITEM_NAMES_ZH: Record<
  string,
  Pick<UsesItem, "name" | "fullName">
> = {
  libernovo: { name: "清闲 Omni" },
  "xiaomi-15": { name: "小米 15" },
  "antigravity-a1": { name: "影翎 A1" },
  "li-auto-livis": { name: "理想 Livis" },
  sspai: { name: "少数派" },
  "arkham-horror": { name: "诡镇奇谈", fullName: "诡镇奇谈：卡牌版" },
  oathsworn: { name: "守誓者" },
  arydia: { name: "阿瑞迪亚" },
  remilia: { name: "蕾米莉亚" },
  flandre: { name: "芙兰朵露" },
  "miku-land-of-the-eternal": {
    name: "初音未来「永恒之地」",
    fullName: "初音未来「永恒之地」（Land of the Eternal）",
  },
};

export const USES_CONTENT_ZH: UsesContent = {
  intro: "君子役物，不役于物。",
  categories: USES_CONTENT.categories.map(category => ({
    ...category,
    title: USES_CATEGORY_TITLE_ZH[category.id] ?? category.title,
    items: category.items.map(item => ({
      ...item,
      ...USES_ITEM_NAMES_ZH[item.id],
    })),
  })),
};
