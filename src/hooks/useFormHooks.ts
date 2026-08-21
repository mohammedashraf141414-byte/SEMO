/**
 * Pre-configured react-hook-form hooks with Zod validation.
 * 
 * These hooks come pre-wired with the correct Zod schema and default values,
 * so components can use them directly without boilerplate.
 * 
 * Usage:
 *   const { register, handleSubmit, errors } = useCheckoutForm();
 *   
 *   <form onSubmit={handleSubmit(onSubmit)}>
 *     <input {...register('customerName')} />
 *     {errors.customerName && <span>{errors.customerName.message}</span>}
 *   </form>
 */

import { useForm, type UseFormReturn, type DefaultValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  checkoutSchema,
  productSchema,
  promoCodeSchema,
  courierSchema,
  shippingZoneSchema,
  reviewSchema,
  storeSettingsSchema,
  journalEntrySchema,
  manualVoucherSchema,
  contactSchema,
  type CheckoutFormData,
  type ProductFormData,
  type PromoCodeFormData,
  type CourierFormData,
  type ShippingZoneFormData,
  type ReviewFormData,
  type StoreSettingsFormData,
  type JournalEntryFormData,
  type ManualVoucherFormData,
  type ContactFormData,
} from '../schemas';

// ─── Generic Helper ──────────────────────────────────────
// Extracts the commonly used properties from UseFormReturn
// for a cleaner API in components
interface FormHookReturn<T extends Record<string, any>> {
  form: UseFormReturn<T>;
  register: UseFormReturn<T>['register'];
  handleSubmit: UseFormReturn<T>['handleSubmit'];
  errors: UseFormReturn<T>['formState']['errors'];
  isSubmitting: boolean;
  isValid: boolean;
  reset: UseFormReturn<T>['reset'];
  watch: UseFormReturn<T>['watch'];
  setValue: UseFormReturn<T>['setValue'];
  control: UseFormReturn<T>['control'];
}

function createFormHook<T extends Record<string, any>>(
  formReturn: UseFormReturn<T>
): FormHookReturn<T> {
  return {
    form: formReturn,
    register: formReturn.register,
    handleSubmit: formReturn.handleSubmit,
    errors: formReturn.formState.errors,
    isSubmitting: formReturn.formState.isSubmitting,
    isValid: formReturn.formState.isValid,
    reset: formReturn.reset,
    watch: formReturn.watch,
    setValue: formReturn.setValue,
    control: formReturn.control,
  };
}

// ═══════════════════════════════════════════════════════════
// CHECKOUT FORM
// ═══════════════════════════════════════════════════════════

export function useCheckoutForm(defaults?: Partial<CheckoutFormData>) {
  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      governorate: '',
      area: '',
      detailedAddress: '',
      orderNotes: '',
      locationLink: '',
      shippingOption: 'standard',
      paymentMethod: 'cash',
      promoCode: '',
      ...defaults,
    } as DefaultValues<CheckoutFormData>,
    mode: 'onBlur', // Validate when user leaves the field
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// PRODUCT FORM
// ═══════════════════════════════════════════════════════════

export function useProductForm(defaults?: Partial<ProductFormData>) {
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      brand: '',
      price: 0,
      cost: 0,
      stock: 50,
      description: '',
      type: 'new',
      discountPercentage: 0,
      isActive: true,
      isGift: false,
      image: '',
      ...defaults,
    } as DefaultValues<ProductFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// PROMO CODE FORM
// ═══════════════════════════════════════════════════════════

export function usePromoCodeForm(defaults?: Partial<PromoCodeFormData>) {
  const form = useForm<PromoCodeFormData>({
    resolver: zodResolver(promoCodeSchema),
    defaultValues: {
      code: '',
      type: 'fixed',
      value: 0,
      usageLimit: 0,
      isActive: true,
      ...defaults,
    } as DefaultValues<PromoCodeFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// COURIER FORM
// ═══════════════════════════════════════════════════════════

export function useCourierForm(defaults?: Partial<CourierFormData>) {
  const form = useForm<CourierFormData>({
    resolver: zodResolver(courierSchema),
    defaultValues: {
      name: '',
      phone: '',
      vehicle: 'Motorcycle',
      status: 'Active',
      ...defaults,
    } as DefaultValues<CourierFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// SHIPPING ZONE FORM
// ═══════════════════════════════════════════════════════════

export function useShippingZoneForm(defaults?: Partial<ShippingZoneFormData>) {
  const form = useForm<ShippingZoneFormData>({
    resolver: zodResolver(shippingZoneSchema),
    defaultValues: {
      name: '',
      governorates: [],
      standardRate: 50,
      fastRate: 100,
      isActive: true,
      ...defaults,
    } as DefaultValues<ShippingZoneFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// REVIEW FORM
// ═══════════════════════════════════════════════════════════

export function useReviewForm(defaults?: Partial<ReviewFormData>) {
  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: '',
      ...defaults,
    } as DefaultValues<ReviewFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// STORE SETTINGS FORM
// ═══════════════════════════════════════════════════════════

export function useStoreSettingsForm(defaults?: Partial<StoreSettingsFormData>) {
  const form = useForm<StoreSettingsFormData>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeName: '',
      contactEmail: '',
      contactPhone: '',
      whatsappNumber: '',
      address: '',
      maintenanceMode: false,
      socialLinks: { facebook: '', instagram: '', tiktok: '' },
      ...defaults,
    } as DefaultValues<StoreSettingsFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// JOURNAL ENTRY FORM
// ═══════════════════════════════════════════════════════════

export function useJournalEntryForm(defaults?: Partial<JournalEntryFormData>) {
  const form = useForm<JournalEntryFormData>({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: {
      description: '',
      referenceId: '',
      lines: [
        { accountId: '', debit: 0, credit: 0 },
        { accountId: '', debit: 0, credit: 0 },
      ],
      ...defaults,
    } as DefaultValues<JournalEntryFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// MANUAL VOUCHER FORM
// ═══════════════════════════════════════════════════════════

export function useManualVoucherForm(defaults?: Partial<ManualVoucherFormData>) {
  const form = useForm<ManualVoucherFormData>({
    resolver: zodResolver(manualVoucherSchema),
    defaultValues: {
      userEmail: '',
      value: 0,
      ...defaults,
    } as DefaultValues<ManualVoucherFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}

// ═══════════════════════════════════════════════════════════
// CONTACT FORM
// ═══════════════════════════════════════════════════════════

export function useContactForm(defaults?: Partial<ContactFormData>) {
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      ...defaults,
    } as DefaultValues<ContactFormData>,
    mode: 'onBlur',
  });
  return createFormHook(form);
}
