// Explicitly selected, public AI-stylised editions of the owner's photographs.
// This collection is independent of the publish/withdraw state of cloud photographs.
export const editorialPhotographs = [
  {
    id: "speaking",
    src: "/images/editorial/sisyphe-speaking-print-v1",
    zh: "分享现场", en: "ON STAGE", width: 1536, height: 1024,
    descriptionZh: "站到台前，把正在做的事讲给别人听。",
    descriptionEn: "On stage, sharing something I’ve been working on.",
  },
  {
    id: "conversation",
    src: "/images/editorial/sisyphe-conversation-print-v1",
    zh: "交流片刻", en: "IN CONVERSATION", width: 1086, height: 1448,
    descriptionZh: "围着一块屏幕，聊聊眼前的东西。",
    descriptionEn: "Looking at a screen together, talking through what’s on it.",
  },
  {
    id: "friends",
    src: "/images/editorial/sisyphe-friends-print-v1",
    zh: "活动合影", en: "WITH FRIENDS", width: 1448, height: 1086,
    descriptionZh: "镜头举起来，大家一起挥手。",
    descriptionEn: "A camera goes up, and everyone waves.",
  },
] as const;
