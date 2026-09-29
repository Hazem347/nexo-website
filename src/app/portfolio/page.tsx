"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ExternalLink, CheckCircle } from "lucide-react";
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
          sizes="(max-width: 768px) 100vw, 33vw"
          className={`object-cover transition-all duration-1000 ${i === currentIndex ? 'opacity-90 group-hover/img:opacity-100 group-hover/img:scale-105 z-10' : 'opacity-0 z-0'}`}
        />
      ))}
    </>
  );
};

export default function PortfolioPage() {
  const { language, dir } = useLanguage();

  const caseStudies = [
    {
      title: language === 'fa' ? "اپلیکیشن موبایل PAF-IAST LMS" : "PAF-IAST LMS Mobile App",
      category: language === 'fa' ? "اپلیکیشن موبایل" : "Mobile App",
      challenge: language === 'fa' ? "LMS تحت وب قدیمی با رابط کاربری ضعیف و عدم دسترسی آسان دانشجویان." : "Old web-based LMS with poor UX and difficult access for students.",
      solution: language === 'fa' ? "طراحی مجدد و توسعه با React Native + Expo با رابط کاربری پرمیوم." : "Premium redesign using React Native + Expo.",
      features: language === 'fa' 
        ? ["داشبورد آموزشی", "حضور و غیاب", "کارنامه با QR Code", "ماژول خوابگاه و کارآموزی با موقعیت‌یاب"] 
        : ["Academic dashboard", "Attendance tracking", "Transcripts with QR code", "Hostel/Internship modules with GPS check-in"],
      img: "/images/1.jpg",
    },
    {
      title: language === 'fa' ? "پلتفرم آموزشی Study Forge" : "Study Forge AI Learning Platform",
      category: language === 'fa' ? "نرم‌افزار SaaS" : "SaaS Platform",
      challenge: language === 'fa' ? "دانشجویان به یک سیستم جامع و هوشمند برای یادگیری نیاز داشتند." : "Students needed an all-in-one AI-powered study system.",
      solution: language === 'fa' ? "توسعه پلتفرم SaaS قدرتمند با Next.js و ادغام هوش مصنوعی." : "Next.js SaaS platform integrating advanced AI.",
      features: language === 'fa' 
        ? ["معلم هوش مصنوعی", "تولید فلش‌کارت و آزمون", "برنامه‌ریز هوشمند", "پیگیری معدل", "حالت تمرکز و تحلیل‌ها"] 
        : ["AI tutor", "Flashcard/quiz generation", "Smart planner", "CGPA tracker", "Focus mode & analytics"],
      img: "/images/2.jpg",
      link: "https://suforg.netlify.app"
    }
  ];

  const otherProjects = [
    {
      title: language === 'fa' ? "Alghani Bakers — سیستم و وب‌سایت" : "Alghani Bakers — Website & Ordering System",
      category: language === 'fa' ? "وب‌سایت فروشگاهی" : "E-commerce Website",
      desc: language === 'fa'
        ? "یک وب‌سایت فروشگاهی کامل برای نانوایی و شیرینی‌پزی الغنی، شامل نمایش محصولات، سفارش آنلاین و مدیریت سفارشات مشتریان."
        : "A complete e-commerce website for Alghani Bakers, featuring a product showcase, online ordering, and customer order management.",
      images: ["/images/alghani1.png", "/images/alghani2.png", "/images/alghani3.png"],
      link: "https://www.alghanibakers.com",
      hasLink: true
    },
    {
      title: language === 'fa' ? "DM Battery House — سیستم مدیریت انبار و فروش" : "DM Battery House — Inventory & POS System",
      category: language === 'fa' ? "سیستم مدیریت، انبارداری و POS" : "Management, Inventory & POS System",
      desc: language === 'fa'
        ? "یک سیستم تحت وب برای مدیریت انبار، ثبت فروش و کنترل موجودی فروشگاه باتری DM، با داشبورد کامل گزارش‌گیری."
        : "A web-based system for DM Battery House to manage inventory, record sales, and track stock, with a full reporting dashboard.",
      images: ["/images/dm2.png", "/images/dm3.png", "/images/dm4.png"],
      link: "https://dmbatteryhouse.netlify.app/",
      hasLink: true
    },
    {
      title: language === 'fa' ? "سیستم POS دسکتاپ" : "Desktop POS System",
      category: language === 'fa' ? "اپلیکیشن دسکتاپ" : "Desktop Application",
      desc: language === 'fa'
        ? "یک اپلیکیشن دسکتاپ POS ساخته‌شده با .NET Framework برای مدیریت فروش، موجودی و مشتریان در محیط ویندوز."
        : "A desktop POS application built with .NET Framework for managing sales, inventory, and customers in a Windows environment.",
      images: ["/images/pos1.png", "/images/pos2.png", "/images/pos3.png"],
      link: "",
      hasLink: false
    }
  ];

  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 relative z-10 bg-navy-900 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-6xl font-black mb-4 sm:mb-6"
          >
            {language === 'fa' ? <>نمونه‌کارهای <span className="text-gold">برگزیده</span></> : <>Featured <span className="text-gold">Portfolio</span></>}
          </motion.h1>
        </div>

        <div className="space-y-16 md:space-y-32 mb-16 md:mb-32">
          {caseStudies.map((study, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="glass p-6 sm:p-8 md:p-12 rounded-3xl"
            >
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
                {/* Visual */}
                <div className="w-full lg:w-1/2 rounded-2xl overflow-hidden bg-navy-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5 relative aspect-square md:aspect-[4/3] group perspective-[1000px]">
                   <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent z-10"></div>
                   <Image 
                     src={study.img} 
                     alt={study.title} 
                     fill 
                     className="object-cover group-hover:scale-105 transition-transform duration-700"
                   />
                </div>

                {/* Info */}
                <div className="w-full lg:w-1/2 space-y-6 sm:space-y-8">
                  <div>
                    <span className="text-gold font-medium tracking-wider text-xs sm:text-sm uppercase mb-2 block">{study.category}</span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">{study.title}</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xl font-bold text-white/80 mb-2">{language === 'fa' ? "چالش:" : "Challenge:"}</h4>
                      <p className="text-white/60 leading-relaxed">{study.challenge}</p>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white/80 mb-2">{language === 'fa' ? "راه‌حل:" : "Solution:"}</h4>
                      <p className="text-white/60 leading-relaxed">{study.solution}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-white/80 mb-4">{language === 'fa' ? "ویژگی‌های کلیدی:" : "Key Features:"}</h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {study.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle size={18} className="text-gold shrink-0 mt-1" />
                          <span className="text-white/70 text-sm">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {study.link && (
                    <a href={study.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-navy-900 font-bold hover:bg-gold-400 transition-colors">
                      {language === 'fa' ? "مشاهده زنده" : "Live View"} <ExternalLink size={18} />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Other Projects Placeholder */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 sm:mb-10 text-center">{language === 'fa' ? "سایر پروژه‌ها" : "Other Projects"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {otherProjects.map((p, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="glass rounded-2xl p-6 group cursor-pointer hover:border-gold/30 transition-colors flex flex-col"
              >
                <div className="aspect-video bg-navy-800 rounded-xl mb-6 relative overflow-hidden flex items-center justify-center border border-white/5 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.2)] transition-shadow group/img">
                  <ImageSlider images={p.images} title={p.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent opacity-60 pointer-events-none z-20"></div>
                </div>
                <span className="text-gold text-xs font-bold uppercase tracking-wider mb-2 block">{p.category}</span>
                <h3 className="text-xl font-bold mb-3">{p.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed mb-6 flex-grow">{p.desc}</p>
                {p.hasLink ? (
                  <a 
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 hover:border-gold hover:bg-gold/10 transition-all text-white hover:text-gold group/btn text-xs sm:text-sm w-fit mt-auto"
                  >
                    {language === 'fa' ? "مشاهده پروژه" : "View Project"}
                    <ExternalLink size={14} />
                  </a>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-white/50 bg-white/5 text-xs sm:text-sm w-fit cursor-default mt-auto">
                    {language === 'fa' ? "اپلیکیشن دسکتاپ" : "Desktop App"}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
