import type { Metadata } from "next";

import { LifeArchive } from "@/components/exhibition/life-archive";
import { getPublicArchivePhotographs } from "@/lib/public-photographs";
import type { PublicArchiveSourcePhotograph } from "@/lib/public-photographs";

export const metadata: Metadata = {
  title: "Life Archive",
  description: "Sisyphe 的生活影像档案：分享现场、交流与活动合影，以及彩色报刊风格化影像。",
  alternates: { canonical: "/archive" },
};

export const revalidate = 240;

const playwrightArchiveFixture: PublicArchiveSourcePhotograph[] = [
  {
    id: "published-e2e-fixture",
    thumbnailPath: "derivatives/published/thumbnail.jpg",
    galleryPath: "derivatives/published/gallery.jpg",
    detailPath: "derivatives/published/detail.jpg",
    title: "雾中的山谷",
    alt: "薄雾覆盖的绿色山谷",
    caption: "清晨，莫干山",
    capturedAt: "2026-06-04",
    location: "莫干山",
    category: "自然",
    displayOrder: 1,
    publishedAt: "2026-06-04T00:00:00.000Z",
    status: "published",
  },
  {
    id: "draft-e2e-fixture",
    thumbnailPath: "derivatives/draft/thumbnail.jpg",
    galleryPath: "derivatives/draft/gallery.jpg",
    detailPath: "derivatives/draft/detail.jpg",
    title: "草稿：不应公开",
    alt: "绝不应该显示的私密草稿",
    caption: null,
    capturedAt: null,
    location: null,
    category: null,
    displayOrder: 2,
    publishedAt: "2026-06-04T00:00:00.000Z",
    status: "draft",
  },
];

export default async function ArchivePage() {
  // The fixture is available exclusively to the local Playwright web server; it
  // lets browser tests verify published rendering without reaching a real account.
  const photographs = process.env.PLAYWRIGHT_ARCHIVE_FIXTURE === "1"
    ? await getPublicArchivePhotographs({
      getPublished: async () => playwrightArchiveFixture,
      signDerivativeUrl: async () => "/archive-e2e-frame.svg",
    })
    : await getPublicArchivePhotographs();

  return <LifeArchive photographs={photographs} />;
}
