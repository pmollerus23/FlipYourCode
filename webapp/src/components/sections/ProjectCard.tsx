import { Card, CardBody, CardTitle } from '../ui/card';

interface ProjectCardProps {
  title: string;
  description: string;
  technologies: string[];
}

export function ProjectCard({ title, description, technologies }: ProjectCardProps) {
  return (
    <Card className="hover:translate-y-[-2px] transition-transform">
      <CardBody>
        <CardTitle>{title}</CardTitle>
  <p className="text-sm text-muted mt-2">
          {description}
        </p>
        <div className="mt-4 flex gap-2">
          {technologies.map((tech, index) => (
            <span
              key={index}
              className="text-xs px-2 py-1 rounded bg-black/5 dark:bg-white/10"
            >
              {tech}
            </span>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
