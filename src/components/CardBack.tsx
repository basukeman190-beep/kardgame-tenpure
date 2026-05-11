import { CARD_BACK_IMAGE } from '../config/cardTemplates';

export default function CardBack({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-card w-full overflow-hidden rounded-[5%] bg-black ${className}`}>
      <img
        src={CARD_BACK_IMAGE}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full select-none"
        draggable={false}
      />
    </div>
  );
}
