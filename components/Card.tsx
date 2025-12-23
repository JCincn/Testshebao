import Link from 'next/link';

interface CardProps {
  title: string;
  description: string;
  href: string;
  icon?: React.ReactNode;
}

export default function Card({ title, description, href, icon }: CardProps) {
  return (
    <Link
      href={href}
      className="block p-8 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-100 cursor-pointer group"
    >
      <div className="flex flex-col items-center text-center space-y-4">
        {icon && (
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
            {icon}
          </div>
        )}
        <h2 className="text-2xl font-semibold text-gray-800">{title}</h2>
        <p className="text-gray-600">{description}</p>
      </div>
    </Link>
  );
}
