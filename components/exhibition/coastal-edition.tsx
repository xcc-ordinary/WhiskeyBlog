"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "gsap";
import { createPortal } from "react-dom";
import { useLanguage } from "@/components/language-provider";
import { site } from "@/lib/site";
import { editorialPhotographs } from "@/lib/editorial-photographs";
import { homeCopy } from "@/lib/home-copy";
import type { ProjectSummary } from "@/lib/content";
import { NewspaperSpread } from "./newspaper-spread";
import { featuredProjects } from "@/lib/featured-projects";

import { CoastalNoteCards } from "./coastal-note-cards";
import { LumiReplyPreview } from "./lumi-reply-preview";
import "./coastal-edition.css";

const [speakingPhotograph, conversationPhotograph, friendsPhotograph] = editorialPhotographs;

type Room = "dreambook" | "lumi" | "life";
export function CoastalEdition({ projects, openRoom, tone, setTone }: {projects:ProjectSummary[];openRoom:(room:Room,event:MouseEvent<HTMLButtonElement>)=>void;tone:number;setTone:(tone:number)=>void}) {
  const {language}=useLanguage();const zh=language==="zh";
  const copy=homeCopy[language];
  const root=useRef<HTMLDivElement>(null);
  const [intro,setIntro]=useState(false);
  useEffect(()=>{
    if(root.current)root.current.dataset.hydrated="true";
    const shell=document.querySelector(".coastal-site");
    if(!shell||document.documentElement.dataset.pageTransition||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const context=gsap.context(()=>{
      const timeline=gsap.timeline({onComplete:()=>{gsap.set(shell,{clearProps:"transform,transformOrigin"});document.body.style.overflow=previousOverflow;setIntro(false);}});
      setIntro(true);
      timeline.set(shell,{scale:.4,rotation:720,y:"25vw",transformOrigin:"50% 10%"})
        .to(shell,{y:"-18vw",duration:2,ease:"expo.inOut"})
        .to(shell,{scale:1,rotation:0,duration:2,ease:"expo.inOut"},"+=.5")
        .to(shell,{y:0,duration:1.5,ease:"expo.inOut"},"<");
      const skip=()=>timeline.progress(1);
      root.current?.addEventListener("coastal-skip-intro",skip,{once:true});
    },root);
    return()=>{context.revert();document.body.style.overflow=previousOverflow;};
  },[]);
  useEffect(()=>{
    const element=root.current;
    if(!element||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const targets=Array.from(element.querySelectorAll<HTMLElement>("[data-reveal]"));
    if(!targets.length)return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.setAttribute("data-revealed","true");observer.unobserve(entry.target);}
    },{rootMargin:"0px 0px -10% 0px",threshold:.05});
    targets.forEach(target=>observer.observe(target));
    return()=>observer.disconnect();
  },[]);
  const dreambook=projects.find(project=>project.slug==="dreambook-realm");
  const lumi=projects.find(project=>project.slug==="lumi");
  const dreambookDescription=dreambook ? (!zh && dreambook.descriptionEn ? dreambook.descriptionEn : dreambook.description) : copy.dreambook;
  const works=[...featuredProjects(projects).map(project=>({id:project.slug,name:!zh&&project.titleEn?project.titleEn:project.title,image:project.coverImage??"/images/placeholders/hero-editorial.svg",alt:project.coverAlt??project.title,coverFit:project.coverFit??"cover",coverPosition:project.coverPosition??"center",description:!zh&&project.descriptionEn?project.descriptionEn:project.description,tag:project.homeLabel??project.tags[0]??"PROJECT",href:project.href})),{id:"life",name:zh?"生活档案":"OFF SCREEN",image:`${speakingPhotograph.src}.webp`,alt:zh?"Whiskey 在分享现场":"Whiskey speaking on stage",coverFit:"cover" as const,coverPosition:"50% 35%",description:copy.life,tag:"JOURNAL",href:"/archive"}];
  return <div className="coastal-edition home-journal" lang={language} ref={root} data-intro={intro?"playing":"complete"}>
    {intro&&createPortal(<button className="edition-skip" onClick={()=>root.current?.dispatchEvent(new Event("coastal-skip-intro"))}>{zh?"跳过入场":"Skip intro"} ↗</button>,document.body)}
    <header className="edition-masthead-band">
      <h1 className="edition-masthead" id="home-title">SISYPHE</h1>
      <p className="edition-dateline"><span>{zh?"一本个人手记":"A PERSONAL JOURNAL"}</span><span>{zh?"阅读 / 做事 / 生活":"READING / MAKING / LIVING"}</span><span>WHISKEY</span></p>
    </header>
    <section className="edition-cover" aria-label={zh?"个人刊物与创作介绍":"Personal journal and introduction"}>
      <aside className="edition-cover-profile">
        <p className="edition-eyebrow">{copy.profileLabel}</p>
        <Link href="/about" className="edition-portrait"><Image src={`${speakingPhotograph.src}.webp`} alt={zh?"Whiskey 在分享现场":"Whiskey speaking on stage"} fill sizes="(max-width:760px) 92vw, (max-width:1100px) 40vw, 32vw"/></Link>
        <h2 className="edition-personal-name">{copy.profileHeading[0]}<br/><em>{copy.profileHeading[1]}</em></h2>
        <p className="edition-dropcap">{copy.introduction}</p>
        <Link className="edition-text-link" href="/about">{copy.about}<span className="edition-arrow" aria-hidden="true">↗</span></Link>
      </aside>
      <div className="edition-cover-world">
        <div className="edition-editorial-cover">
          <p className="edition-cover-eyebrow">{copy.journal}</p>
          <h2 className="edition-personal-motto"><span>{copy.motto[0]}</span><span>{copy.motto[1]}</span></h2>
          <div className="edition-cover-foot"><span>{copy.coverNote}</span><Link className="edition-cta-primary" href="/projects">{copy.projects}<span className="edition-arrow" aria-hidden="true">↗</span></Link></div>
        </div>
        <nav className="edition-cover-selected" aria-label={zh?"精选作品":"Selected work"}>
          <p className="edition-eyebrow">{zh?"精选作品":"SELECTED WORK"}</p>
          <ol>{works.slice(0,3).map((work,index)=><li key={work.id}><Link href={work.href}><span className="edition-selected-index" aria-hidden="true">0{index+1}</span><span className="edition-selected-name">{work.name}</span><span className="edition-selected-tag">{work.tag}</span><span className="edition-arrow" aria-hidden="true">↗</span></Link></li>)}</ol>
        </nav>
      </div>
    </section>
    <NewspaperSpread works={works} zh={zh} />
    <section className="edition-reading" data-reveal aria-labelledby="home-reading-title"><header><p className="edition-eyebrow">{copy.readingLabel}</p><h2 id="home-reading-title">{copy.readingTitle}</h2></header><div className="edition-reading-columns">{copy.reading.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></section>
    <section className="edition-interlude"><p className="edition-eyebrow">{zh?"项目手记":"PROJECT NOTES"}</p><h2 className="edition-personal-work">{copy.workHeading}</h2></section>
    {(dreambook || lumi) && <section className="edition-projects" data-reveal id="selected-work" data-project-count={Number(Boolean(dreambook)) + Number(Boolean(lumi))}>
      {dreambook && <div className="edition-project-story"><div className="edition-project-topline"><h2>{copy.dreambookHeading}</h2><p>{copy.dreambookAside}</p><span>01 / DREAMBOOK REALM</span></div><button className="edition-project-art" type="button" data-room-trigger="dreambook" aria-haspopup="dialog" onClick={event=>openRoom("dreambook",event)}><Image style={{objectFit:dreambook?.coverFit,objectPosition:dreambook?.coverPosition}} src={dreambook?.coverImage??"/images/projects/dreambook-realm-cover.png"} alt={dreambook?.coverAlt??(zh?"翻开藏梦书境项目":"Open Dreambook Realm")} fill sizes="(max-width:760px) 100vw, 62vw"/><span>{dreambook ? (zh?`翻开${dreambook.title}`:`OPEN ${dreambook.titleEn??dreambook.title}`) : (zh?"翻开藏梦书境":"OPEN THE DREAMBOOK")} ↗</span></button><p className="edition-project-description">{dreambookDescription}</p></div>}
      {lumi && <aside className="edition-project-aside"><p className="edition-eyebrow">02 / LUMI</p><h2>{zh?<>让回应<br/>更有<em>分寸。</em></>:<>A LITTLE<br/>MORE <em>CARE.</em></>}</h2><article aria-label={zh?"Lumi 交互样例":"Lumi interactive example"}><LumiReplyPreview zh={zh} tone={tone} onToneChange={setTone} groupLabel={zh?"试用 Lumi 回复语气":"Try Lumi reply tones"}/></article><button className="edition-oval-cta" data-room-trigger="lumi" aria-haspopup="dialog" onClick={event=>openRoom("lumi",event)}><span>{zh?"了解 LUMI":"MEET LUMI"}</span><b aria-hidden="true">⟶</b></button></aside>}
    </section>}
    <section className="edition-life" data-reveal><div className="edition-life-heading"><span>{copy.lifeLabel}</span><h2>{copy.lifeHeading[0]}<br/><em>{copy.lifeHeading[1]}</em></h2><p>{copy.life}</p><button className="edition-text-link" data-room-trigger="life" onClick={event=>openRoom("life",event)}>{copy.archive} ↗</button></div><div className="edition-life-photos"><figure><button className="edition-life-image" aria-label={zh?"打开生活档案":"Open life archive"} onClick={event=>openRoom("life",event)}><Image src={`${friendsPhotograph.src}.webp`} alt={zh?"Whiskey 与伙伴们的活动合影，彩色报刊风格化影像":"Whiskey and friends at an event, styled as a colour editorial print"} fill sizes="(max-width:760px) 60vw, 36vw"/></button><figcaption>{zh?"活动合影":"WITH FRIENDS"}</figcaption></figure><figure><button className="edition-life-detail-image" aria-label={zh?"查看交流照片与生活档案":"View conversation photograph and life archive"} onClick={event=>openRoom("life",event)}><Image src={`${conversationPhotograph.src}.webp`} alt={zh?"Whiskey 和身边的人一起看平板，彩色报刊风格化影像":"Whiskey looking at a tablet with another person, styled as a colour editorial print"} fill sizes="(max-width:760px) 34vw, 20vw"/></button><figcaption>{zh?"交流片刻":"IN CONVERSATION"}</figcaption></figure><p className="edition-photo-note">{zh?"过往现场 · 影像经 AI 风格化处理":"EARLIER MOMENTS · AI-STYLISED PHOTOGRAPHS"}</p></div></section>
    <CoastalNoteCards/>
    <section className="edition-correspondence" data-reveal aria-labelledby="home-letter-title"><div><p className="edition-eyebrow">{zh?"来信":"CORRESPONDENCE"}</p><h2 id="home-letter-title">{copy.contact}</h2><p className="edition-letter">{copy.letter}</p></div><a className="edition-letter-link" href={`mailto:${site.email}`}><span>{copy.email}</span><span aria-hidden="true">↗</span></a></section>
    <footer className="edition-colophon"><span>SISYPHE © 2026</span><span>{copy.journal}</span><a href={`mailto:${site.email}`}>{site.email}</a></footer>
  </div>;
}
