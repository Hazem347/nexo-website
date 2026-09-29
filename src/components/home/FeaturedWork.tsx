"use client";

import { useState, useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const ImageSlider = ({ images, title }: { images: string[], title: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <>
      {images.map((img, i) => (
        <Image 
          key={i}
          src={img} 
          alt={title} 
          fill 
          sizes="(max-width: 768px) 100vw, 50vw"
          className={`object-cover transition-all duration-1000 ${i === currentIndex ? 'opacity-90 group-hover/img:opacity-100 group-hover/img:scale-105 z-10' : 'opacity-0 z-0'}`}
        />
      ))}
    </>
  );
};

const TiltCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  
  const transform = useMotionTemplate`rotateX(${mouseXSpring}deg) rotateY(${mouseYSpring}deg)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    
    x.set(yPct * 10); // tilt range
    y.set(xPct * 10);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d", transform }}
      className={`relative w-full rounded-2xl overflow-hidden glass ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default function FeaturedWork() {
  const { language, dir } = useLanguage();

  const works = [
    {
      title: language === 'fa' ? "اپلیکیشن موبایل PAF-IAST LMS" : "PAF-IAST LMS Mobile App",
      category: language === 'fa' ? "اپلیکیشن موبایل" : "Mobile App",
      desc: language === 'fa' 
        ? "یک پلتفرم جامع آموزشی با رابط کاربری اختصاصی برای دانشجویان، شامل سیستم حضور و غیاب، کارنامه دیجیتال و نقشه یکپارچه." 
        : "A comprehensive academic platform with a premium UI for students, featuring attendance tracking, digital transcripts, and integrated maps.",
      images: ["/images/1.jpg"],
      link: "/portfolio",
      hasLink: true,
      reverse: false
    },
    {
      title: language === 'fa' ? "پلتفرم آموزشی هوش مصنوعی Study Forge" : "Study Forge AI Learning Platform",
      category: language === 'fa' ? "وب‌سایت SaaS" : "SaaS Web App",
      desc: language === 'fa' 
        ? "یک پلتفرم نوین یادگیری مبتنی بر هوش مصنوعی با امکاناتی نظیر تولید فلش‌کارت، برنامه‌ریز هوشمند و پیگیری معدل دانشجویی." 
        : "An innovative AI-powered learning platform with flashcard generation, smart planner, and CGPA tracking.",
      images: ["/images/2.jpg"],
      link: "https://suforg.netlify.app/",
      hasLink: true,
      reverse: true
    },
    {
      title: language === 'fa' ? "Alghani Bakers — سیستم و وب‌سایت" : "Alghani Bakers — Website & Ordering System",
      category: language === 'fa' ? "وب‌سایت فروشگاهی" : "E-commerce Website",
      desc: language === 'fa'
        ? "یک وب‌سایت فروشگاهی کامل برای نانوایی و شیرینی‌پزی الغنی، شامل نمایش محصولات، سفارش آنلاین و مدیریت سفارشات مشتریان."
        : "A complete e-commerce website for Alghani Bakers, featuring a product showcase, online ordering, and customer order management.",
      images: ["/images/alghani1.png", "/images/alghani2.png", "/images/alghani3.png"],
      link: "https://www.alghanibakers.com",
      hasLink: true,
      reverse: false
    },
    {
      title: language === 'fa' ? "DM Battery House — سیستم مدیریت انبار و فروش" : "DM Battery House — Inventory & POS System",
      category: language === 'fa' ? "سیستم مدیریت، انبارداری و POS" : "Management, Inventory & POS System",
      desc: language === 'fa'
        ? "یک سیستم تحت وب برای مدیریت انبار، ثبت فروش و کنترل موجودی فروشگاه باتری DM، با داشبورد کامل گزارش‌گیری."
        : "A web-based system for DM Battery House to manage inventory, record sales, and track stock, with a full reporting dashboard.",
      images: ["/images/dm2.png", "/images/dm3.png", "/images/dm4.png"],
      link: "https://dmbatteryhouse.netlify.app/",
      hasLink: true,
      reverse: true
    },
    {
      title: language === 'fa' ? "سیستم POS دسکتاپ" : "Desktop POS System",
      category: language === 'fa' ? "اپلیکیشن دسکتاپ" : "Desktop Application",
      desc: language === 'fa'
        ? "یک اپلیکیشن دسکتاپ POS ساخته‌شده با .NET Framework برای مدیریت فروش، موجودی و مشتریان در محیط ویندوز."
        : "A desktop POS application built with .NET Framework for managing sales, inventory, and customers in a Windows environment.",
      images: ["/images/pos1.png", "/images/pos2.png", "/images/pos3.png"],
      link: "",
      hasLink: false,
      reverse: false
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-navy-900 relative z-10 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            {language === 'fa' ? <>پروژه‌های <span className="text-gold">برگزیده</span></> : <>Featured <span className="text-gold">Work</span></>}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/60 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed"
          >
            {language === 'fa' 
              ? "نگاهی به برخی از برترین پروژه‌هایی که با افتخار برای مشتریان خود خلق کرده‌ایم." 
              : "Take a look at some of the premium digital experiences we've proudly crafted for our clients."}
          </motion.p>
        </div>

        {/* Style for Marquee */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes marquee-ltr {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          @keyframes marquee-rtl {
            0% { transform: translateX(0); }
            100% { transform: translateX(50%); }
          }
          .animate-marquee-ltr {
            animation: marquee-ltr 80s linear infinite;
          }
          .animate-marquee-rtl {
            animation: marquee-rtl 80s linear infinite;
          }
        `}} />

        <div className="relative w-full overflow-hidden flex" dir={dir}>
          {/* Gradient Masks for smooth edges */}
          <div className={`absolute top-0 bottom-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} w-12 md:w-32 bg-gradient-to-r ${dir === 'rtl' ? 'from-navy-900 to-transparent z-20' : 'from-navy-900 to-transparent z-20'}`} style={dir === 'rtl' ? { background: 'linear-gradient(to left, #0a1128, transparent)' } : { background: 'linear-gradient(to right, #0a1128, transparent)' }}></div>
          <div className={`absolute top-0 bottom-0 ${dir === 'rtl' ? 'left-0' : 'right-0'} w-12 md:w-32 bg-gradient-to-l ${dir === 'rtl' ? 'from-navy-900 to-transparent z-20' : 'from-navy-900 to-transparent z-20'}`} style={dir === 'rtl' ? { background: 'linear-gradient(to right, #0a1128, transparent)' } : { background: 'linear-gradient(to left, #0a1128, transparent)' }}></div>
          
          <div className={`flex w-max gap-8 md:gap-16 group ${dir === 'rtl' ? 'animate-marquee-rtl' : 'animate-marquee-ltr'} hover:[animation-play-state:paused] pb-10 pt-10 px-8 md:px-16`}>
            {[...works, ...works].map((work, idx) => (
              <div key={idx} className={`w-[85vw] md:w-[700px] lg:w-[900px] flex-shrink-0 flex flex-col ${work.reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-6 lg:gap-12`}>
                {/* Image side with 3D tilt */}
                <div className="w-full lg:w-1/2 perspective-[2000px]">
                  <TiltCard className="aspect-[4/3] group/tilt cursor-pointer shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/10 p-2">
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-navy-800 group/img">
                      <ImageSlider images={work.images} title={work.title} />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent opacity-60 pointer-events-none"></div>
                    </div>
                  </TiltCard>
                </div>

                {/* Content side */}
                <div className="w-full lg:w-1/2" dir={dir}>
                  <div className="flex items-center gap-4 mb-4 mt-4 lg:mt-0">
                    <div className="h-px w-12 bg-gold"></div>
                    <span className="text-gold font-medium tracking-wider text-xs sm:text-sm uppercase">{work.category}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">{work.title}</h3>
                  <p className="text-white/60 text-base md:text-lg leading-relaxed mb-6 sm:mb-8">
                    {work.desc}
                  </p>
                  {work.hasLink ? (
                    <Link 
                      href={work.link}
                      target={work.link.startsWith('http') ? "_blank" : undefined}
                      rel={work.link.startsWith('http') ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 hover:border-gold hover:bg-gold/10 transition-all text-white hover:text-gold group/btn text-sm sm:text-base w-fit"
                    >
                      {language === 'fa' ? "مشاهده پروژه" : "View Project"}
                      <ArrowUpRight size={18} className={`group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform ${dir === 'rtl' ? 'rotate-[-90deg] group-hover/btn:-translate-x-1' : ''}`} />
                    </Link>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 text-white/50 bg-white/5 text-sm sm:text-base w-fit cursor-default">
                      {language === 'fa' ? "اپلیکیشن دسکتاپ" : "Desktop App"}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 md:mt-32 text-center">
          <Link 
            href="/portfolio"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/5 border border-white/10 hover:border-gold/50 hover:bg-white/10 transition-all font-medium"
          >
            {language === 'fa' ? "مشاهده همه نمونه‌کارها" : "See All Projects"}
          </Link>
        </div>
      </div>
    </section>
  );
}
