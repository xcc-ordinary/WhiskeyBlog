"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import { editorialPhotographs as printPhotographs } from "@/lib/editorial-photographs";
import { useLanguage } from "@/components/language-provider";
import type { PublicArchivePhotograph } from "@/lib/public-photographs";
import type { ProjectSummary } from "@/lib/content";
import { CoastalEdition, type Room } from "./coastal-edition";
import "./home-studio.css";
import "./coastal-preview.css";

export function HomeStudio({ photographs, projects = [] }: { photographs: PublicArchivePhotograph[]; projects?: ProjectSummary[] }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const named = photographs.filter(photo => photo.title !== "未命名照片");
  const photos = (named.length ? named : photographs).slice().sort((a,b) => Number(/hack|演讲|分享/i.test(b.title ?? "")) - Number(/hack|演讲|分享/i.test(a.title ?? ""))).slice(0,2);
  function openRoom(_room: Room, event: MouseEvent<HTMLButtonElement>) {
    opener.current = event.currentTarget; dialog.current?.showModal(); document.body.style.overflow = "hidden";
  }
  function closeRoom() { dialog.current?.close(); document.body.style.overflow = ""; opener.current?.focus(); }
  return <div className="home-studio summer-home summer-portal coastal-edition-host" ref={root} lang={zh ? "zh" : "en"}>
    <CoastalEdition projects={projects} openRoom={openRoom} />
    <dialog ref={dialog} data-lenis-prevent className="portal-dialog" aria-labelledby="portal-dialog-title" onCancel={event => {event.preventDefault(); closeRoom();}} onClose={() => {document.body.style.overflow=""; opener.current?.focus();}}>
      <div className="portal-dialog-frame">
        <header className="portal-dialog-header"><div><p>{zh ? "作品之外，真实的日常" : "THE PERSON BEHIND THE PROJECTS"}</p><h2 id="portal-dialog-title">{zh ? "生活档案" : "Life archive"}</h2></div><button type="button" onClick={closeRoom} aria-label={zh ? "关闭预览" : "Close preview"}>×</button></header>
        <div className="home-life portal-life"><div className="portal-print-photographs" aria-label={zh ? "彩色报刊影像" : "Colour editorial photographs"}>{printPhotographs.map(photo=><a key={photo.src} href={`${photo.src}.png`} target="_blank" rel="noreferrer"><Image src={`${photo.src}.webp`} alt={zh ? `${photo.zh} · AI 风格化影像` : `${photo.en} · AI-stylised photograph`} width={photo.width} height={photo.height} sizes="(max-width:760px) 70vw, 40vw"/><span>{zh ? photo.zh : photo.en} ↗</span></a>)}</div><p className="portal-print-caption">{zh ? "过往现场，经 AI 风格化处理。点击查看完整图片。" : "Earlier moments, styled with AI. Open a photograph to view the full image."}</p><div className="portal-photographs">{photos.map((photo,index) => <Link className="home-photo" href="/archive" key={photo.id} onClick={closeRoom}><Image src={photo.galleryUrl} alt={photo.alt} width={800} height={800} unoptimized /><span><small>{String(index+1).padStart(2,"0")} / {index === 0 ? (zh ? "分享现场" : "ON STAGE") : (zh ? "日常片段" : "OFF SCREEN")}</small>{photo.title?.replace(/Hackthon/gi,"Hackathon") || (zh ? "日常片刻" : "Everyday moments")}</span></Link>)}{!photos.length ? <p>{zh ? "生活档案暂时未能载入。" : "The archive is temporarily unavailable."}</p> : null}</div><div className="portal-room-footer"><p>{zh ? "分享现场，和那些普通、具体的生活片段。" : "On stage, and ordinary moments away from the screen."}</p><Link href="/archive" onClick={closeRoom}>{zh ? "查看全部影像" : "All photographs"} ↗</Link></div></div>
      </div>
    </dialog>
  </div>;
}
