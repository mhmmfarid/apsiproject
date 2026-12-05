import React from 'react';
import { FileSearch, ShoppingBasket } from 'lucide-react';

interface EmptyStateCardProps {
  variant: 'cart' | 'data';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="bg-kartu border border-kertas-border rounded-2xl p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
      <div
        className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
          variant === 'cart'
            ? 'bg-cabai-soft text-cabai'
            : 'bg-kertas-hangat text-cabai'
        }`}
      >
        {variant === 'cart' ? (
          <ShoppingBasket className="w-8 h-8" strokeWidth={1.85} />
        ) : (
          <FileSearch className="w-8 h-8" strokeWidth={1.85} />
        )}
      </div>

      <div className="space-y-1 max-w-xs">
        <h3 className="text-base sm:text-lg font-extrabold text-arang">{title}</h3>
        <p className="text-xs sm:text-sm text-abu leading-relaxed">{description}</p>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-1 min-h-[42px] px-5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
            variant === 'cart'
              ? 'bg-cabai hover:bg-cabai-dark text-white shadow-xs'
              : 'bg-kertas border border-kertas-border hover:bg-kertas-hangat text-arang'
          }`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
