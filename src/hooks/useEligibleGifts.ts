import { useMemo } from 'react';
import { useOffers } from '../context/OffersContext';
import { useCart } from '../context/CartContext';

export interface UnlockedGift {
  offerId: string;
  offerTitle: string;
  giftProductId: string;
  isCustomGift: boolean;
  quantity: number;
}

export interface OfferProgress {
  offerId: string;
  offerTitle: string;
  requiredQuantity: number;
  currentQuantity: number;
  remainingQuantity: number;
  isUnlocked: boolean;
  giftProductId: string;
  isCustomGift: boolean;
}

export function useEligibleGifts() {
  const { offers, claimedGifts } = useOffers();
  const { items: cartItems } = useCart();

  const { unlockedGifts, offerProgress } = useMemo(() => {
    const activeOffers = offers.filter(o => o.isActive);
    const gifts: UnlockedGift[] = [];
    const progressList: OfferProgress[] = [];

    // Count ALL items in the cart (total quantity, regardless of brand/type)
    // Exclude items that are already free gifts (price === 0)
    const totalCartItems = cartItems
      .filter(item => item.price > 0)
      .reduce((sum, item) => sum + item.quantity, 0);

    activeOffers.forEach(offer => {
      const required = offer.buyQuantity;
      const currentCount = Math.min(totalCartItems, required);
      const remaining = Math.max(0, required - totalCartItems);
      const isUnlocked = totalCartItems >= required;

      if (isUnlocked) {
        gifts.push({
          offerId: offer.id,
          offerTitle: offer.title,
          giftProductId: offer.rewardProductId,
          isCustomGift: offer.rewardProductId !== 'same_as_cart',
          quantity: 1
        });
      }

      progressList.push({
        offerId: offer.id,
        offerTitle: offer.title,
        requiredQuantity: required,
        currentQuantity: currentCount,
        remainingQuantity: remaining,
        isUnlocked,
        giftProductId: offer.rewardProductId,
        isCustomGift: offer.rewardProductId !== 'same_as_cart',
      });
    });

    return { unlockedGifts: gifts, offerProgress: progressList };
  }, [offers, claimedGifts, cartItems]);

  return { unlockedGifts, offerProgress };
}

