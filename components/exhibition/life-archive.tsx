"use client";

import Image from "next/image";
import { useLanguage } from "@/components/language-provider";
import { editorialPhotographs } from "@/lib/editorial-photographs";
import type { PublicArchivePhotograph } from "@/lib/public-photographs";
import { ArchiveMosaic } from "./archive-mosaic";
import "./life-archive.css";

export function LifeArchive({ photographs }: { photographs: PublicArchivePhotograph[] }) {
  const { language } = useLanguage();
  const zh = language === "zh";

  return <div className="archive-page-shell life-archive-edition" lang={language}>
    <header className="archive-edition-heading">
      <p className="section-label">SISYPHE / {zh ? "生活档案" : "LIFE ARCHIVE"}</p>
      <h1>Life Archive</h1>
      <p>{zh ? "分享现场，认识的人，还有一些想留下来的片刻。" : "On stage, people I’ve met, and moments I want to keep."}</p>
    </header>

    <section className="archive-print-collection" aria-labelledby="archive-print-title">
      <header className="archive-print-heading">
        <div><p className="section-label">01 / {zh ? "彩色报刊影像" : "COLOUR PRINT EDITION"}</p><h2 id="archive-print-title">{zh ? "一些过往现场" : "A few earlier moments"}</h2></div>
        <span>{String(editorialPhotographs.length).padStart(2, "0")} / {zh ? "精选影像" : "SELECTED FRAMES"}</span>
      </header>
      <div className="archive-print-grid">
        {editorialPhotographs.map((photo, index) => <figure key={photo.id} data-editorial-photo={photo.id}>
          <a href={`${photo.src}.png`} target="_blank" rel="noreferrer" aria-label={zh ? `查看完整图片：${photo.zh}` : `View full image: ${photo.en}`}>
            <Image src={`${photo.src}.webp`} alt={zh ? `${photo.zh} · 彩色报刊风格化影像` : `${photo.en} · colour editorial photograph`} width={photo.width} height={photo.height} sizes="(max-width:760px) 90vw, (max-width:1100px) 50vw, 45vw" />
          </a>
          <figcaption><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{zh ? photo.zh : photo.en}</h3><p>{zh ? photo.descriptionZh : photo.descriptionEn}</p><a href={`${photo.src}.png`} target="_blank" rel="noreferrer">{zh ? "查看完整图片" : "View full image"} ↗</a></div></figcaption>
        </figure>)}
      </div>
      <p className="archive-print-note">{zh ? "这些是过往照片的 AI 风格化版本，采用暖纸、墨蓝与彩色印刷颗粒。" : "AI-stylised editions of earlier photographs, with warm paper, ink-blue shadows and colour print grain."}</p>
    </section>

    <section className="archive-published-collection" aria-labelledby="archive-published-title">
      <header className="archive-print-heading"><div><p className="section-label">02 / {zh ? "公开照片" : "PUBLISHED PHOTOGRAPHS"}</p><h2 id="archive-published-title">{zh ? "其他生活片段" : "More moments"}</h2></div><span>{String(photographs.length).padStart(2, "0")} / PUBLIC FRAMES</span></header>
      {photographs.length ? <ArchiveMosaic photographs={photographs} /> : <p className="archive-published-empty">{zh ? "其他影像会在整理、发布后出现在这里。" : "More photographs will appear here as they’re organised and published."}</p>}
    </section>
  </div>;
}
