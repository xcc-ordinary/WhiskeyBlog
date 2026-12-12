"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "gsap";
import { useLanguage } from "@/components/language-provider";
import { site } from "@/lib/site";
import { editorialPhotographs } from "@/lib/editorial-photographs";
import { homeCopy } from "@/lib/home-copy";
import type { ProjectSummary } from "@/lib/content";
import type { ProjectCoverFit } from "@/lib/project-images";
import { featuredProjects } from "@/lib/featured-projects";
import { LumiReplyPreview } from "./lumi-reply-preview";
import "./coastal-edition.css";
import "./monograph.css";

const [speakingPhotograph, conversationPhotograph, friendsPhotograph] = editorialPhotographs;

export type Room = "life";
type Work = { id: string; name: string; image: string; alt: string; coverFit: ProjectCoverFit; coverPosition: string; description: string; tag: string | null; aside: string | null; href: string };

function DocFigure({ work, zh }: { work: Work; zh: boolean }) {
  const [failed, setFailed] = useState(false);
  return <figure className="doc-main doc-fig">
    <Link className="doc-figmedia" href={work.href} aria-label={work.name}>{failed
      ? <span className="doc-figmissing" role="img" aria-label={`${work.alt} · ${zh ? "封面暂不可用" : "cover unavailable"}`}>{zh ? "封面暂不可用" : "COVER UNAVAILABLE"}</span>
      : <Image src={work.image} alt={work.alt} fill sizes="(max-width: 900px) calc(100vw - 54px), 641px" style={{ objectFit: work.coverFit, objectPosition: work.coverPosition }} onError={() => setFailed(true)} />}</Link>
    <figcaption><span className="doc-fignum" /><Link className="doc-figtitle" href={work.href}>{work.name}</Link></figcaption>
    <p className="doc-figbody">{work.description}</p>
  </figure>;
}

export function CoastalEdition({ projects, openRoom }: { projects: ProjectSummary[]; openRoom: (room: Room, event: MouseEvent<HTMLButtonElement>) => void }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const copy = homeCopy[language];
  const root = useRef<HTMLDivElement>(null);
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (root.current) root.current.dataset.hydrated = "true";
    const shell = document.querySelector(".coastal-site");
    if (!shell || document.documentElement.dataset.pageTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: () => { gsap.set(shell, { clearProps: "transform,transformOrigin" }); document.body.style.overflow = previousOverflow; setIntro(false); } });
      setIntro(true);
      timeline.set(shell, { scale: .4, rotation: 720, y: "25vw", transformOrigin: "50% 10%" })
        .to(shell, { y: "-18vw", duration: 2, ease: "expo.inOut" })
        .to(shell, { scale: 1, rotation: 0, duration: 2, ease: "expo.inOut" }, "+=.5")
        .to(shell, { y: 0, duration: 1.5, ease: "expo.inOut" }, "<");
    }, root);
    return () => { context.revert(); document.body.style.overflow = previousOverflow; };
  }, []);
  const works: Work[] = featuredProjects(projects).map(project => ({
    id: project.slug,
    name: !zh && project.titleEn ? project.titleEn : project.title,
    image: project.coverImage ?? "/images/placeholders/hero-editorial.svg",
    alt: project.coverAlt ?? project.title,
    coverFit: project.coverFit ?? "cover",
    coverPosition: project.coverPosition ?? "center",
    description: !zh && project.descriptionEn ? project.descriptionEn : project.description,
    tag: project.homeLabel ?? null,
    aside: project.slug === "dreambook-realm" ? copy.dreambookAside : null,
    href: project.href,
  }));
  const explore = [
    { title: zh ? "写下来的" : "ON PAPER", text: zh ? "读过的书，想过的问题，还有没想明白的部分。" : "Books I’ve read, questions I’ve sat with, and things I haven’t figured out.", href: "/blog" },
    { title: zh ? "动手做的" : "IN THE MAKING", text: zh ? "有了想做的东西，就试着把它做出来。" : "When an idea makes me want to build something, I give it a try.", href: "/projects" },
    { title: zh ? "生活里的" : "EVERYDAY LIFE", text: zh ? "活动现场，和一些想留下来的生活片段。" : "Events, and moments from everyday life I want to keep.", href: "/archive" },
    { title: zh ? "关于我" : "ABOUT ME", text: zh ? "我是 Whiskey，也叫 Sisyphe。在做事的过程中，慢慢认识自己。" : "I’m Whiskey, also Sisyphe. Getting to know myself through the things I do.", href: "/about" },
  ];
  return <div className="coastal-edition home-journal" lang={language} ref={root} data-intro={intro ? "playing" : "complete"}>
    <h1 className="edition-masthead" id="home-title" aria-label="Sisyphe"><svg viewBox="0 0 1200 220" aria-hidden="true" focusable="false"><text x="599" y="195" textAnchor="middle" textLength="1136" lengthAdjust="spacingAndGlyphs">SISYPHE</text></svg></h1>
    <div className="edition-folio"><span>{zh ? "一本个人手记" : "A PERSONAL JOURNAL"}</span><span>{zh ? "阅读 / 做事 / 生活" : "READING / MAKING / LIVING"}</span><span>WHISKEY / SISYPHE</span></div>
    <div className="monograph">
      <header className="doc-opening">
        <p className="doc-epigraph">{zh ? copy.motto.join("") : copy.motto.join(" ")}</p>
        <p className="doc-covernote">{copy.coverNote}</p>
      </header>

      <section className="doc-block" aria-labelledby="doc-about">
        <div className="doc-row">
          <div className="doc-main">
            <p className="doc-label">{copy.profileLabel}</p>
            <h2 className="doc-head" id="doc-about">{zh ? copy.profileHeading.join("") : copy.profileHeading.join(" ")}</h2>
            <p>{copy.introduction}</p>
            <p className="doc-linkline"><Link href="/about">{copy.about}</Link></p>
          </div>
          <aside className="doc-note doc-note--fig">
            <Image src={`${speakingPhotograph.src}.webp`} alt={zh ? "Whiskey 在分享现场" : "Whiskey speaking on stage"} width={speakingPhotograph.width} height={speakingPhotograph.height} />
          </aside>
        </div>
      </section>

      <section className="doc-sec doc-sec--work" aria-labelledby="doc-work">
        <header className="doc-sechead"><span className="doc-secnum" /><h2 id="doc-work">{copy.workHeading}</h2></header>
        {works.map(work => <div className="doc-row" key={work.id}>
          <DocFigure work={work} zh={zh} />
          {work.tag || work.aside ? <aside className="doc-note">{work.tag ? <p className="doc-tag">{work.tag}</p> : null}{work.aside ? <p>{work.aside}</p> : null}</aside> : null}
        </div>)}
        <div className="doc-row"><p className="doc-main doc-linkline"><Link href="/projects">{copy.projects}</Link></p></div>
      </section>

      <section className="doc-sec" aria-labelledby="doc-reading">
        <header className="doc-sechead"><span className="doc-secnum" /><h2 id="doc-reading">{copy.readingLabel}</h2></header>
        <div className="doc-row">
          <div className="doc-main">
            <h3 className="doc-subhead">{copy.readingTitle}</h3>
            <ol className="doc-bib">{copy.reading.map(item => <li key={item.title}><div><p className="doc-bibkey">{item.title}</p><p>{item.text}</p></div></li>)}</ol>
          </div>
        </div>
      </section>

      <section className="doc-sec" aria-labelledby="doc-lumi">
        <header className="doc-sechead"><span className="doc-secnum" /><h2 id="doc-lumi">LUMI</h2></header>
        <div className="doc-example">
          <div className="doc-row"><p className="doc-main doc-exhead">{zh ? "交互样例 · 预设回复" : "Interactive example · Preset replies"}</p></div>
          <LumiReplyPreview zh={zh} groupLabel={zh ? "试用 Lumi 回复语气" : "Try Lumi reply tones"} />
          <div className="doc-row"><p className="doc-main doc-linkline"><Link href="/projects/lumi">{zh ? "详见 LUMI 项目" : "See the LUMI project"} →</Link></p></div>
        </div>
      </section>

      <section className="doc-sec" aria-labelledby="doc-life">
        <header className="doc-sechead"><span className="doc-secnum" /><h2 id="doc-life">{copy.lifeHeading[0]}</h2></header>
        <div className="doc-row">
          <div className="doc-main">
            <h3 className="doc-subhead">{copy.lifeHeading[1]}</h3>
            <p>{copy.life}</p>
            <p className="doc-linkline"><button type="button" className="doc-textlink" data-room-trigger="life" onClick={event => openRoom("life", event)}>{copy.archive}</button></p>
          </div>
          <aside className="doc-note"><p className="doc-meta">{copy.lifeLabel}</p></aside>
        </div>
        <div className="doc-row">
          <div className="doc-main doc-figpair">
            {[friendsPhotograph, conversationPhotograph].map(photo => <figure className="doc-fig" key={photo.id}>
              <Image src={`${photo.src}.webp`} alt={photo.id === "friends" ? (zh ? "Whiskey 与伙伴们的活动合影，彩色报刊风格化影像" : "Whiskey and friends at an event, styled as a colour editorial print") : (zh ? "Whiskey 和身边的人一起看平板，彩色报刊风格化影像" : "Whiskey looking at a tablet with another person, styled as a colour editorial print")} width={photo.width} height={photo.height} />
              <figcaption><span className="doc-fignum" /><span className="doc-figtitle">{zh ? photo.zh : photo.en}</span></figcaption>
            </figure>)}
          </div>
          <aside className="doc-note"><p>{zh ? "过往现场 · 影像经 AI 风格化处理" : "EARLIER MOMENTS · AI-STYLISED PHOTOGRAPHS"}</p></aside>
        </div>
      </section>

      <section className="doc-block doc-contact" aria-labelledby="doc-letter">
        <div className="doc-row">
          <div className="doc-main">
            <h2 className="doc-head" id="doc-letter">{copy.contact}</h2>
            <p>{copy.letter}</p>
            <p className="doc-linkline"><a href={`mailto:${site.email}`}>{copy.email}</a></p>
          </div>
        </div>
      </section>

      <section className="doc-block" aria-labelledby="doc-explore">
        <div className="doc-row">
          <div className="doc-main">
            <h2 className="doc-head" id="doc-explore">{zh ? "探索更多" : "Explore more"}</h2>
            <ol className="doc-bib">{explore.map(item => <li key={item.href}><div><p className="doc-bibkey"><Link href={item.href}>{item.title}</Link></p><p>{item.text}</p></div></li>)}</ol>
          </div>
        </div>
      </section>

      <footer className="doc-colophon">SISYPHE © 2026</footer>
    </div>
  </div>;
}
