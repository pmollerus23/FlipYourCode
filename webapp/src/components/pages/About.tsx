import { motion } from 'framer-motion';
import { useState } from 'react';
import { 
  Calendar,
  MapPin,
  Code,
  Briefcase,
  GraduationCap,
  Mail
} from 'lucide-react';
import { TalkToMeModal } from '../TalkToMeModal';

export default function About() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-20"
        >
          <h1 className="text-4xl font-bold mb-6">About Me</h1>
          <p className="text-xl max-w-3xl mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Full-stack developer passionate about building scalable solutions and leveraging modern technologies to solve complex problems.
          </p>
        </motion.div>

        {/* Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-16"
        >
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 p-6 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
            {/* Profile Photo */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="relative mb-4">
                <div className="w-48 h-48 rounded-lg overflow-hidden border border-subtle dark:border-subtle shadow-lg bg-card dark:bg-card p-2">
                  <img 
                    src="/me_hiking.jpg" 
                    alt="Phil hiking" 
                    className="w-full h-full object-cover rounded-md"
                  />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-[rgb(var(--fg))] mb-1">Phil</h3>
              <p className="text-muted text-center text-sm">Full-Stack Developer</p>
            </div>

            {/* Quick Facts */}
            <div className="flex-1 lg:ml-6">
              <h2 className="text-xl font-semibold mb-6">Quick Facts</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary dark:text-blue-300" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Location</p>
                    <p className="text-sm text-secondary">United States (citizen)</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-primary dark:text-green-300" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Experience</p>
                    <p className="text-sm text-secondary">3+ years</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                    <Code className="w-5 h-5 text-primary dark:text-purple-300" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Specialization</p>
                    <p className="text-sm text-secondary">Full-stack Development</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-primary dark:text-orange-300" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Work Authorization</p>
                    <p className="text-sm text-secondary">No sponsorship required</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Column - Experience & Education */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-10"
          >
            {/* Experience Section */}
            <div className="p-8 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-lg bg-[--color-accent]/10 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[--color-accent]" />
                </div>
                <h2 className="text-2xl font-semibold">Experience</h2>
              </div>
              
              <div className="space-y-8">
                <div className="relative pl-6 border-l-2 border-[--color-accent]">
                  <div className="absolute w-3 h-3 bg-[--color-accent] rounded-full -left-[7px] top-2"></div>
                  <h3 className="font-semibold text-lg mb-2">Full-Stack Developer</h3>
                  <p className="text-sm text-[--color-accent] font-medium mb-3">Deloitte • Current Role</p>
                  <p className="text-sm leading-relaxed text-muted">
                    Developing innovative generative AI applications and enterprise-scale solutions. 
                    Architecting full-stack systems that leverage modern technologies to deliver 
                    cutting-edge AI-powered experiences for clients across various industries.
                  </p>
                </div>
                
                <div className="relative pl-6 border-l-2 border-gray-300 dark:border-gray-600">
                  <div className="absolute w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full -left-[7px] top-2"></div>
                  <h3 className="font-semibold mb-2">Data Engineer Intern</h3>
                  <p className="text-sm text-muted font-medium mb-3">Hanover Insurance Company</p>
                  <p className="text-sm leading-relaxed text-muted">
                    Worked on data pipeline development and analytics infrastructure to support 
                    business intelligence initiatives and data-driven decision making processes.
                  </p>
                </div>
                
                <div className="relative pl-6 border-l-2 border-gray-300 dark:border-gray-600">
                  <div className="absolute w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full -left-[7px] top-2"></div>
                  <h3 className="font-semibold mb-2">Software Developer Intern</h3>
                  <p className="text-sm text-muted font-medium mb-3">Columbia University</p>
                  <p className="text-sm leading-relaxed text-muted">
                    Contributed to software development projects within the university environment, 
                    gaining hands-on experience with modern development practices and technologies.
                  </p>
                </div>
              </div>
            </div>

            {/* Education */}
            <div className="p-8 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[--color-accent]/10 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-[--color-accent]" />
                </div>
                <h2 className="text-2xl font-semibold">Education</h2>
              </div>
              
              <div className="relative pl-6 border-l-2 border-[--color-accent]">
                <div className="absolute w-3 h-3 bg-[--color-accent] rounded-full -left-[7px] top-2"></div>
                <h3 className="font-semibold text-lg mb-2">Bachelor of Science in Computer Science</h3>
                <p className="text-sm text-[--color-accent] font-medium mb-3">Dickinson College • Class of 2023</p>
                <p className="text-sm leading-relaxed text-muted">
                  Comprehensive computer science education with focus on software engineering, 
                  algorithms, and modern development practices.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Technical Skills */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Technical Skills */}
            <div className="p-8 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-lg bg-[--color-accent]/10 flex items-center justify-center">
                  <Code className="w-5 h-5 text-[--color-accent]" />
                </div>
                <h2 className="text-2xl font-semibold">Technical Expertise</h2>
              </div>
              
              <div className="space-y-8">
                <div>
                  <h3 className="font-semibold mb-4 text-lg">Backend Development</h3>
                  <div className="flex flex-wrap gap-3">
                    {['.NET Core', 'C#', 'PostgreSQL', 'Microsoft SQL Server', 'Python', 'Java', 'Spring Boot', 'Go', 'Entity Framework', 'ORMs'].map((tech) => (
                      <span key={tech} className="px-3 py-2 text-sm bg-blue-50 dark:bg-blue-900/20 text-primary dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-800">{tech}</span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4 text-lg">Frontend Development</h3>
                  <div className="flex flex-wrap gap-3">
                    {['React', 'Angular', 'TypeScript', 'Tailwind CSS', 'Material UI', 'Vite'].map((tech) => (
                      <span key={tech} className="px-3 py-2 text-sm bg-green-50 dark:bg-green-900/20 text-primary dark:text-green-300 rounded-lg border border-green-200 dark:border-green-800">{tech}</span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4 text-lg">Cloud & DevOps</h3>
                  <div className="flex flex-wrap gap-3">
                    {['AWS', 'Docker', 'GitHub Actions', 'Azure DevOps', 'CI/CD'].map((tech) => (
                      <span key={tech} className="px-3 py-2 text-sm bg-purple-50 dark:bg-purple-900/20 text-primary dark:text-purple-300 rounded-lg border border-purple-200 dark:border-purple-800">{tech}</span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4 text-lg">AI & Integration</h3>
                  <div className="flex flex-wrap gap-3">
                    {['OpenAI API', 'Auth0', 'SendGrid', 'REST APIs', 'WebSockets','Microservices'].map((tech) => (
                      <span key={tech} className="px-3 py-2 text-sm bg-orange-50 dark:bg-orange-900/20 text-primary dark:text-orange-300 rounded-lg border border-orange-200 dark:border-orange-800">{tech}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="text-center mt-20 p-8 rounded-xl border border-subtle dark:border-subtle bg-card dark:bg-card"
        >
          <h2 className="text-2xl font-semibold mb-4">Let's Work Together</h2>
          <p className="text-muted mb-6 text-lg max-w-2xl mx-auto">
            Interested in collaborating or have a project in mind? I'd love to hear from you.
          </p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-3 px-6 py-3 bg-[--color-accent] text-[--color-accent-foreground] rounded-lg hover:opacity-90 transition-opacity text-lg font-medium"
          >
            <Mail className="w-5 h-5" />
            Get In Touch
          </button>
        </motion.div>
      </div>

      <TalkToMeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
