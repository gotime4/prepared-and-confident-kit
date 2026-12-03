import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Package, Utensils, Users, BookOpen, CircleDollarSign, BriefcaseBusiness, GraduationCap, HeartPulse, HandHeart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ResourceCardProps {
  icon: React.ReactNode;
  title: string;
  source: string;
  url: string;
  description: string;
  iconBgColor: string;
  iconColor: string;
}

const ResourceCard = ({
  icon,
  title,
  source,
  url,
  description,
  iconBgColor,
  iconColor
}: ResourceCardProps) => {
  return (
    <motion.div
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300"
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="p-8 md:p-10 flex flex-col h-full">
        <div className={`${iconBgColor} w-16 h-16 rounded-full flex items-center justify-center mb-6`}>
          <div className={`${iconColor} w-7 h-7`}>
            {icon}
          </div>
        </div>
        
        <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2">{title}</h3>
        
        <HoverCard>
          <HoverCardTrigger>
            <p className="text-sm text-gray-500 mb-4 underline decoration-dotted underline-offset-2 cursor-help">
              Source: {source}
            </p>
          </HoverCardTrigger>
          <HoverCardContent className="text-sm">
            View the original resource at this trusted organization.
          </HoverCardContent>
        </HoverCard>
        
        <p className="text-gray-700 flex-grow mb-8">
          {description}
        </p>
        
        <a 
          href={url} 
          target="_blank" 
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white py-3 px-5 rounded-full hover:bg-gray-800 transition-colors w-full font-medium text-center"
        >
          Visit Resource
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </motion.div>
  );
};

const TrustedResources = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main id="main-content" className="flex-grow px-4 pt-20">
        {/* Hero Image */}
        <div className="w-full max-w-3xl mx-auto">
          <div aria-hidden="true" className="my-8 flex justify-center">
            <BookOpen className="h-16 w-16 rounded-2xl bg-white p-4 text-primary" />
          </div>
          {/* Title & Subtitle */}
          <h1 className="px-4 text-center text-3xl font-extrabold text-gray-900 sm:text-4xl md:text-5xl">Trusted Self-Reliance Resources</h1>
          <p className="text-lg text-gray-700 text-center mb-10 max-w-2xl mx-auto">
            Official Church materials and trusted public resources across preparedness, finances,
            employment, education, emotional resilience, nutrition, and household stability.
          </p>
          {/* Info Box */}
          <div className="bg-sky-50 rounded-xl p-6 flex items-start gap-4 mb-8 shadow-sm border border-sky-100">
            <span className="bg-sky-100 rounded-full p-3 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-sky-500" />
            </span>
            <div>
              <h2 className="font-bold text-lg mb-1 text-gray-900">Why Use Trusted Resources?</h2>
              <p className="text-gray-800 text-base">
                RelianceHQ should help you find the right source, not become the source of every
                answer. Always verify current eligibility, availability, and professional guidance.
              </p>
            </div>
          </div>
          <div className="mb-10 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <h2 className="font-bold text-emerald-950">Need something nearby?</h2>
            <p className="mx-auto mt-1 max-w-2xl text-sm text-emerald-900">
              Build a verified directory of local public programs without recording member
              referrals, private needs, or outcomes.
            </p>
            <Button asChild className="mt-4">
              <Link to="/local-resources">Open local resource directory</Link>
            </Button>
          </div>
        </div>
        
        {/* Resources Grid */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              
              {/* Emergency Kits Card */}
              <ResourceCard
                icon={<Package />}
                title="Emergency Kits (72-Hour)"
                source="Ready.gov – Emergency Kit Guide"
                url="https://www.ready.gov/kit"
                description="The official U.S. guide to building a 72-hour emergency kit for disasters and evacuations."
                iconBgColor="bg-blue-50"
                iconColor="text-blue-600"
              />

              <ResourceCard
                icon={<CircleDollarSign />}
                title="Personal Finances"
                source="The Church of Jesus Christ – Personal Finances"
                url="https://www.churchofjesuschrist.org/life/self-reliance/personal-finances?lang=eng"
                description="Official course information covering budgeting, debt, protection from hardship, and long-term stewardship."
                iconBgColor="bg-emerald-50"
                iconColor="text-emerald-700"
              />

              <ResourceCard
                icon={<BriefcaseBusiness />}
                title="Employment Resources"
                source="The Church of Jesus Christ – Find a Better Job"
                url="https://www.churchofjesuschrist.org/self-reliance/course-materials/find-a-better-job?lang=eng"
                description="Official course materials for job-search strategy, networking, résumés, interviews, and accountable action."
                iconBgColor="bg-indigo-50"
                iconColor="text-indigo-700"
              />

              <ResourceCard
                icon={<GraduationCap />}
                title="Education for Better Work"
                source="The Church of Jesus Christ – Education Resources"
                url="https://www.churchofjesuschrist.org/life/education/what-education-resources-does-the-church-offer?lang=eng"
                description="Explore education planning, EnglishConnect, BYU–Pathway Worldwide, and other official education resources."
                iconBgColor="bg-violet-50"
                iconColor="text-violet-700"
              />

              <ResourceCard
                icon={<HeartPulse />}
                title="Emotional Resilience"
                source="The Church of Jesus Christ – Finding Strength in the Lord"
                url="https://www.churchofjesuschrist.org/life/self-reliance/emotional-resilience?lang=eng"
                description="Official course information for healthy thinking, stress, relationships, coping skills, and strength in Jesus Christ."
                iconBgColor="bg-rose-50"
                iconColor="text-rose-700"
              />

              <ResourceCard
                icon={<HandHeart />}
                title="Community Service"
                source="JustServe"
                url="https://www.justserve.org/"
                description="Find volunteer opportunities and strengthen local relationships through service where JustServe is available."
                iconBgColor="bg-teal-50"
                iconColor="text-teal-700"
              />
              
              {/* Long-Term Food Storage Card */}
              <ResourceCard
                icon={<Utensils />}
                title="Long-Term Food Storage"
                source="Utah State University – Food Storage Basics"
                url="https://extension.usu.edu/foodstorage/"
                description="Evidence-based food storage tips from university experts on shelf life, packaging, and nutrition."
                iconBgColor="bg-amber-50"
                iconColor="text-amber-600"
              />
              
              {/* LDS Self-Reliance Card */}
              <ResourceCard
                icon={<Users />}
                title="LDS Self-Reliance"
                source="The Church of Jesus Christ – Self-Reliance Resources"
                url="https://www.churchofjesuschrist.org/self-reliance"
                description="Official tools and courses for building spiritual, financial, and emergency preparedness self-reliance."
                iconBgColor="bg-emerald-50"
                iconColor="text-emerald-600"
              />
              
            </div>
            {/* Tip Box */}
            <div className="bg-sky-50 rounded-xl p-4 flex items-center gap-3 mt-10 border border-sky-100 max-w-3xl mx-auto">
              <span className="bg-sky-100 rounded-full p-2 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-sky-500"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" /></svg>
              </span>
              <span className="text-sky-900 text-base">Bookmark this page and revisit it regularly for new and updated preparedness resources.</span>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default TrustedResources;
