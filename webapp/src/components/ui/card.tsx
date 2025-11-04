import { cn } from '../../lib/cn';

export function Card(props: React.HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return (
    <div
      className={cn(
  'rounded-xl border border-soft bg-card backdrop-blur',
        className
      )}
      {...rest}
    />
  );
}

export function CardBody(props: React.HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div className={cn('p-6', className)} {...rest} />;
}

export function CardTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  const { className, ...rest } = props;
  return <h3 className={cn('text-lg font-semibold tracking-tight', className)} {...rest} />;
}
