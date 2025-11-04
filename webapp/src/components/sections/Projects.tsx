import { motion } from 'framer-motion';
import { 
  SiDotnet,
  SiReact,
  SiPostgresql,
  SiDigitalocean,
  SiDocker,
  SiOpenai,
  SiNginx,
  SiAuth0
} from 'react-icons/si';

const TECH_STACK = [
  {
    name: '.NET Core',
    description: 'Backend APIs & microservices',
    icon: SiDotnet,
    color: 'text-[#512BD4] dark:text-[#512BD4]'
  },
  {
    name: 'React',
    description: 'Modern frontend development',
    icon: SiReact,
    color: 'text-[#61DAFB] dark:text-[#61DAFB]'
  },
  {
    name: 'PostgreSQL',
    description: 'Reliable data storage',
    icon: SiPostgresql,
    color: 'text-[#336791] dark:text-[#336791]'
  },
  {
    name: 'DigitalOcean',
    description: 'VPS hosting & DNS management',
    icon: SiDigitalocean,
    color: 'text-[#0080FF] dark:text-[#0080FF]'
  },
  {
    name: 'Docker',
    description: 'Containerization & DevOps',
    icon: SiDocker,
    color: 'text-[#2496ED] dark:text-[#2496ED]'
  },
  {
    name: 'OpenAI',
    description: 'AI integration & solutions',
    icon: SiOpenai,
    color: 'text-openai'
  },
  {
    name: 'Nginx',
    description: 'Reverse proxy & networking',
    icon: SiNginx,
    color: 'text-[#009639] dark:text-[#009639]'
  },
  {
    name: 'Auth0',
    description: 'Authentication & user management',
    icon: SiAuth0,
    color: 'text-[#EB5424] dark:text-[#EB5424]'
  }
];

export function Projects() {
  const iconWrapper = 'flex-shrink-0 p-2 rounded-md group-hover:scale-110 transition-transform duration-200 border border-soft bg-black/5 dark:bg-white/10';
  return (
    <section className="pb-24">
      <h2 className="text-xl font-semibold mb-6">Tech Stack</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {TECH_STACK.map((tech, i) => (
          <motion.div
            key={tech.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="group"
          >
            <div className="h-full p-4 rounded-lg border border-soft bg-card hover:translate-y-[-2px] transition-all duration-200 hover:shadow-lg dark:hover:shadow-xl dark:hover:shadow-black/20">
              <div className="flex items-start space-x-3">
                <div className={iconWrapper}>
                  <tech.icon 
                    className={`w-5 h-5 ${tech.color}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-[rgb(var(--fg))] group-hover:text-[--color-accent] transition-colors">
                    {tech.name}
                  </h3>
                  <p className="text-xs mt-1 leading-relaxed text-muted">
                    {tech.description}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
