import { Hammer } from 'lucide-react';

export default function PlaceholderSection({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary relative overflow-hidden group">
         <div className="absolute inset-0 bg-primary/20 animate-pulse"></div>
         <Hammer size={40} className="relative z-10" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">{title} Management</h1>
        <p className="text-gray-400 max-w-md mx-auto">
          This section is currently under construction. Once the backend is integrated, this module will be activated.
        </p>
      </div>
    </div>
  );
}
