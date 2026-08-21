/**
 * Zod Validation Schemas (Zod v4 compatible)
 * 
 * Centralized validation schemas for all forms in the application.
 * These schemas ensure data integrity before sending to the back-end.
 * 
 * Usage:
 *   import { checkoutSchema, type CheckoutFormData } from '../schemas';
 *   const { register, handleSubmit } = useForm<CheckoutFormData>({
 *     resolver: zodResolver(checkoutSchema),
 *   });
 */

import { z } from 'zod';

// ═══════════════════════════════════════════════════════════
// CHECKOUT / ORDER FORM
// ═══════════════════════════════════════════════════════════

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .min(3, 'الاسم يجب أن يكون 3 أحرف على الأقل')
    .max(100, 'الاسم طويل جداً'),
  customerPhone: z
    .string()
    .regex(/^01[0125][0-9]{8}$/, 'رقم الهاتف غير صالح — يجب أن يبدأ بـ 01 ويكون 11 رقم'),
  customerEmail: z
    .string()
    .email('البريد الإلكتروني غير صالح')
    .optional()
    .or(z.literal('')),
  governorate: z
    .string()
    .min(1, 'يرجى اختيار المحافظة'),
  area: z
    .string()
    .min(1, 'يرجى اختيار المنطقة'),
  detailedAddress: z
    .string()
    .min(5, 'العنوان التفصيلي يجب أن يكون 5 أحرف على الأقل')
    .max(500, 'العنوان طويل جداً'),
  orderNotes: z
    .string()
    .max(500, 'الملاحظات لا يمكن أن تتجاوز 500 حرف')
    .optional()
    .or(z.literal('')),
  locationLink: z
    .string()
    .url('رابط الموقع غير صالح')
    .optional()
    .or(z.literal('')),
  shippingOption: z.enum(['standard', 'fast'], {
    message: 'يرجى اختيار طريقة الشحن',
  }),
  paymentMethod: z.enum(['cash', 'instapay', 'wallet'], {
    message: 'يرجى اختيار طريقة الدفع',
  }),
  promoCode: z
    .string()
    .optional()
    .or(z.literal('')),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

// ═══════════════════════════════════════════════════════════
// PRODUCT FORM (Admin - Add/Edit Product)
// ═══════════════════════════════════════════════════════════

export const productSchema = z.object({
  name: z
    .string()
    .min(2, 'اسم المنتج يجب أن يكون حرفين على الأقل')
    .max(200, 'اسم المنتج طويل جداً'),
  brand: z
    .string()
    .min(1, 'يرجى إدخال البراند'),
  price: z
    .number({ message: 'يرجى إدخال سعر صحيح' })
    .positive('السعر يجب أن يكون أكبر من صفر')
    .max(100000, 'السعر مرتفع جداً'),
  cost: z
    .number({ message: 'يرجى إدخال تكلفة صحيحة' })
    .nonnegative('التكلفة لا يمكن أن تكون سالبة')
    .optional(),
  stock: z
    .number({ message: 'يرجى إدخال كمية صحيحة' })
    .int('الكمية يجب أن تكون رقم صحيح')
    .nonnegative('الكمية لا يمكن أن تكون سالبة'),
  description: z
    .string()
    .max(2000, 'الوصف طويل جداً')
    .optional()
    .or(z.literal('')),
  type: z.enum(['new', 'best']),
  discountPercentage: z
    .number()
    .min(0, 'نسبة الخصم لا يمكن أن تكون سالبة')
    .max(100, 'نسبة الخصم لا يمكن أن تتجاوز 100%'),
  isActive: z.boolean(),
  isGift: z.boolean(),
  image: z
    .string()
    .min(1, 'يرجى إدخال رابط الصورة'),
});

export type ProductFormData = z.infer<typeof productSchema>;

// ═══════════════════════════════════════════════════════════
// PROMO CODE FORM (Admin)
// ═══════════════════════════════════════════════════════════

export const promoCodeSchema = z.object({
  code: z
    .string()
    .min(3, 'الكود يجب أن يكون 3 أحرف على الأقل')
    .max(30, 'الكود طويل جداً')
    .regex(/^[A-Z0-9_-]+$/i, 'الكود يجب أن يحتوي على أحرف إنجليزية وأرقام فقط'),
  type: z.enum(['fixed', 'percentage']),
  value: z
    .number({ message: 'يرجى إدخال قيمة صحيحة' })
    .positive('القيمة يجب أن تكون أكبر من صفر'),
  usageLimit: z
    .number({ message: 'يرجى إدخال حد استخدام صحيح' })
    .int('حد الاستخدام يجب أن يكون رقم صحيح')
    .nonnegative('حد الاستخدام لا يمكن أن يكون سالباً'),
  isActive: z.boolean(),
}).refine(
  (data) => {
    if (data.type === 'percentage' && data.value > 100) {
      return false;
    }
    return true;
  },
  {
    message: 'نسبة الخصم لا يمكن أن تتجاوز 100%',
    path: ['value'],
  }
);

export type PromoCodeFormData = z.infer<typeof promoCodeSchema>;

// ═══════════════════════════════════════════════════════════
// COURIER FORM (Admin - Shipping)
// ═══════════════════════════════════════════════════════════

export const courierSchema = z.object({
  name: z
    .string()
    .min(3, 'اسم المندوب يجب أن يكون 3 أحرف على الأقل')
    .max(100, 'الاسم طويل جداً'),
  phone: z
    .string()
    .regex(/^01[0125][0-9]{8}$/, 'رقم الهاتف غير صالح — يجب أن يبدأ بـ 01 ويكون 11 رقم'),
  vehicle: z.enum(['Motorcycle', 'Car', 'Van', 'Truck'], {
    message: 'يرجى اختيار نوع المركبة',
  }),
  status: z.enum(['Active', 'On Leave', 'Terminated']),
});

export type CourierFormData = z.infer<typeof courierSchema>;

// ═══════════════════════════════════════════════════════════
// SHIPPING ZONE FORM (Admin)
// ═══════════════════════════════════════════════════════════

export const shippingZoneSchema = z.object({
  name: z
    .string()
    .min(2, 'اسم المنطقة يجب أن يكون حرفين على الأقل'),
  governorates: z
    .array(z.string())
    .min(1, 'يرجى اختيار محافظة واحدة على الأقل'),
  standardRate: z
    .number({ message: 'يرجى إدخال سعر صحيح' })
    .nonnegative('السعر لا يمكن أن يكون سالباً'),
  fastRate: z
    .number({ message: 'يرجى إدخال سعر صحيح' })
    .nonnegative('السعر لا يمكن أن يكون سالباً'),
  isActive: z.boolean(),
}).refine(
  (data) => data.fastRate >= data.standardRate,
  {
    message: 'سعر الشحن السريع يجب أن يكون أكبر من أو يساوي سعر الشحن العادي',
    path: ['fastRate'],
  }
);

export type ShippingZoneFormData = z.infer<typeof shippingZoneSchema>;

// ═══════════════════════════════════════════════════════════
// REVIEW FORM (Customer)
// ═══════════════════════════════════════════════════════════

export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'يرجى اختيار تقييم')
    .max(5, 'التقييم الأقصى 5 نجوم'),
  comment: z
    .string()
    .min(10, 'التعليق يجب أن يكون 10 أحرف على الأقل')
    .max(1000, 'التعليق طويل جداً'),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;

// ═══════════════════════════════════════════════════════════
// STORE SETTINGS FORM (Admin)
// ═══════════════════════════════════════════════════════════

export const storeSettingsSchema = z.object({
  storeName: z
    .string()
    .min(2, 'اسم المتجر يجب أن يكون حرفين على الأقل')
    .max(100, 'اسم المتجر طويل جداً'),
  contactEmail: z
    .string()
    .email('البريد الإلكتروني غير صالح'),
  contactPhone: z
    .string()
    .min(5, 'رقم الهاتف قصير جداً'),
  whatsappNumber: z
    .string()
    .min(5, 'رقم الواتساب قصير جداً'),
  address: z
    .string()
    .min(5, 'العنوان قصير جداً')
    .max(300, 'العنوان طويل جداً'),
  maintenanceMode: z.boolean(),
  socialLinks: z.object({
    facebook: z.string().optional().or(z.literal('')),
    instagram: z.string().optional().or(z.literal('')),
    tiktok: z.string().optional().or(z.literal('')),
  }),
});

export type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;

// ═══════════════════════════════════════════════════════════
// JOURNAL ENTRY FORM (Admin - Finance)
// ═══════════════════════════════════════════════════════════

export const journalLineSchema = z.object({
  accountId: z.string().min(1, 'يرجى اختيار الحساب'),
  debit: z.number().nonnegative('المدين لا يمكن أن يكون سالباً'),
  credit: z.number().nonnegative('الدائن لا يمكن أن يكون سالباً'),
});

export const journalEntrySchema = z.object({
  description: z
    .string()
    .min(3, 'الوصف يجب أن يكون 3 أحرف على الأقل')
    .max(300, 'الوصف طويل جداً'),
  referenceId: z.string().optional().or(z.literal('')),
  lines: z
    .array(journalLineSchema)
    .min(2, 'القيد يجب أن يحتوي على سطرين على الأقل'),
}).refine(
  (data) => {
    const totalDebits = data.lines.reduce((sum, l) => sum + l.debit, 0);
    const totalCredits = data.lines.reduce((sum, l) => sum + l.credit, 0);
    return Math.abs(totalDebits - totalCredits) < 0.01;
  },
  {
    message: 'القيد غير متوازن — إجمالي المدين يجب أن يساوي إجمالي الدائن',
    path: ['lines'],
  }
);

export type JournalEntryFormData = z.infer<typeof journalEntrySchema>;

// ═══════════════════════════════════════════════════════════
// VOUCHER GENERATION FORM (Admin)
// ═══════════════════════════════════════════════════════════

export const manualVoucherSchema = z.object({
  userEmail: z
    .string()
    .email('البريد الإلكتروني غير صالح'),
  value: z
    .number({ message: 'يرجى إدخال قيمة صحيحة' })
    .positive('القيمة يجب أن تكون أكبر من صفر')
    .max(10000, 'القيمة مرتفعة جداً'),
});

export type ManualVoucherFormData = z.infer<typeof manualVoucherSchema>;

// ═══════════════════════════════════════════════════════════
// CONTACT FORM
// ═══════════════════════════════════════════════════════════

export const contactSchema = z.object({
  name: z
    .string()
    .min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  email: z
    .string()
    .email('البريد الإلكتروني غير صالح'),
  subject: z
    .string()
    .min(3, 'الموضوع يجب أن يكون 3 أحرف على الأقل')
    .max(200, 'الموضوع طويل جداً'),
  message: z
    .string()
    .min(10, 'الرسالة يجب أن تكون 10 أحرف على الأقل')
    .max(2000, 'الرسالة طويلة جداً'),
});

export type ContactFormData = z.infer<typeof contactSchema>;
