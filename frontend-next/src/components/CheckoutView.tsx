'use client';

import { CreditCard, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState, type SubmitEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice, placeOrder, toProxyMediaPath } from '@/lib/api';
import type {
  CartResponse,
  CheckoutPayload,
  CheckoutStockIssue,
  UserProfile,
} from '@/types/api';

type CheckoutField = keyof CheckoutPayload;

type CheckoutValidationCode =
  | 'fullNameRequired'
  | 'fullNameTooLong'
  | 'emailRequired'
  | 'emailInvalid'
  | 'phoneRequired'
  | 'phoneTooLong'
  | 'addressRequired'
  | 'cardNumberInvalid'
  | 'cardExpiryFormat'
  | 'cardExpired'
  | 'cardCvcInvalid';

type CheckoutFieldError =
  | { kind: 'validation'; code: CheckoutValidationCode }
  | { kind: 'backend'; messages: string[] };

type CheckoutFormErrorState =
  | { kind: 'fixFields' }
  | { kind: 'stockInsufficient' }
  | { kind: 'emptyCart' }
  | { kind: 'cardDeclined' }
  | { kind: 'cardExpiryOrCvc' }
  | { kind: 'invalidCardNumber' }
  | { kind: 'checkFields' }
  | { kind: 'extra'; messages: string[] }
  | { kind: 'createFailed'; detail: string | null }
  | null;

const KNOWN_FIELDS = new Set<string>([
  'full_name',
  'email',
  'phone',
  'address',
  'card_number',
  'card_expiry',
  'card_cvc',
]);

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const CARD_DIGITS_PATTERN = /^\d{13,19}$/;
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/(\d{2})$/;
const CVC_PATTERN = /^\d{3,4}$/;

function isCardExpired(expiry: string): boolean {
  const match = EXPIRY_PATTERN.exec(expiry);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const expiryEndOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
  return expiryEndOfMonth.getTime() < Date.now();
}

function validateCheckoutForm(
  form: CheckoutPayload,
): Partial<Record<CheckoutField, CheckoutFieldError>> {
  const errors: Partial<Record<CheckoutField, CheckoutFieldError>> = {};

  const fullName = form.full_name.trim();
  if (!fullName) {
    errors.full_name = { kind: 'validation', code: 'fullNameRequired' };
  } else if (fullName.length > 150) {
    errors.full_name = { kind: 'validation', code: 'fullNameTooLong' };
  }

  const email = form.email.trim();
  if (!email) {
    errors.email = { kind: 'validation', code: 'emailRequired' };
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = { kind: 'validation', code: 'emailInvalid' };
  }

  const phone = form.phone.trim();
  if (!phone) {
    errors.phone = { kind: 'validation', code: 'phoneRequired' };
  } else if (phone.length > 20) {
    errors.phone = { kind: 'validation', code: 'phoneTooLong' };
  }

  if (!form.address.trim()) {
    errors.address = { kind: 'validation', code: 'addressRequired' };
  }

  const cardDigits = form.card_number.replace(/\s+/g, '');
  if (!CARD_DIGITS_PATTERN.test(cardDigits)) {
    errors.card_number = { kind: 'validation', code: 'cardNumberInvalid' };
  }

  const expiry = form.card_expiry.trim();
  if (!EXPIRY_PATTERN.test(expiry)) {
    errors.card_expiry = { kind: 'validation', code: 'cardExpiryFormat' };
  } else if (isCardExpired(expiry)) {
    errors.card_expiry = { kind: 'validation', code: 'cardExpired' };
  }

  const cvc = form.card_cvc.trim();
  if (!CVC_PATTERN.test(cvc)) {
    errors.card_cvc = { kind: 'validation', code: 'cardCvcInvalid' };
  }

  return errors;
}

function formatExpiryInput(nextRaw: string, prevValue: string): string {
  const cleaned = nextRaw.replace(/[^\d/]/g, '').slice(0, 5);
  if (
    cleaned.length === 2 &&
    nextRaw.length > prevValue.length &&
    !cleaned.includes('/')
  ) {
    return `${cleaned}/`;
  }
  return cleaned;
}

function CheckoutSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div
      aria-label={ariaLabel}
      className="mt-8 grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]"
    >
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <div className="h-5 w-28 rounded bg-muted" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-11 rounded-xl bg-muted" />
            <div className="h-11 rounded-xl bg-muted" />
            <div className="h-11 rounded-xl bg-muted" />
          </div>
          <div className="h-24 rounded-xl bg-muted" />
        </div>
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <div className="h-5 w-32 rounded bg-muted" />
          <div className="h-11 rounded-xl bg-muted" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-11 rounded-xl bg-muted" />
            <div className="h-11 rounded-xl bg-muted" />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="h-5 w-24 rounded bg-muted" />
        <div className="h-16 rounded-xl bg-muted" />
        <div className="h-16 rounded-xl bg-muted" />
        <div className="h-7 w-full rounded bg-muted" />
      </div>
    </div>
  );
}

interface CheckoutFormSectionProps {
  user: UserProfile;
  cart: CartResponse;
  onOrderCreated: (orderNo: string) => Promise<void>;
  onCartRefreshNeeded: () => Promise<void>;
}

function CheckoutFormSection({
  user,
  cart,
  onOrderCreated,
  onCartRefreshNeeded,
}: CheckoutFormSectionProps) {
  const t = useTranslations('Checkout');
  const tCommon = useTranslations('Common');

  const [form, setForm] = useState<CheckoutPayload>(() => ({
    full_name: user.username,
    email: user.email,
    phone: user.phone,
    address: user.address,
    card_number: '',
    card_expiry: '',
    card_cvc: '',
  }));

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CheckoutField, CheckoutFieldError>>
  >({});
  const [formError, setFormError] = useState<CheckoutFormErrorState>(null);
  const [stockIssues, setStockIssues] = useState<CheckoutStockIssue[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const estimatedPoints = Math.max(0, Math.floor(Number(cart.total_price) || 0));

  function translateBackendMessage(message: string): string {
    if (message === 'Payment was declined by issuer.') {
      return t('errors.backendDeclined');
    }
    if (message === 'Invalid card number.') {
      return t('errors.invalidCardNumber');
    }
    if (message === 'CVC 格式錯誤,需為 3-4 碼數字') {
      return t('validation.cardCvcInvalid');
    }
    if (message === '格式需為 MM/YY，例如 09/28。') {
      return t('validation.cardExpiryFormat');
    }
    if (message === '這張卡已過期。') {
      return t('validation.cardExpired');
    }
    return message;
  }

  function renderFieldError(error: CheckoutFieldError | undefined): string | null {
    if (!error) return null;
    if (error.kind === 'validation') {
      return t(`validation.${error.code}`);
    }
    return error.messages.map(translateBackendMessage).join(' ');
  }

  function renderFormError(error: CheckoutFormErrorState): string | null {
    if (!error) return null;
    switch (error.kind) {
      case 'fixFields':
        return t('errors.fixFields');
      case 'stockInsufficient':
        return t('errors.stockInsufficient');
      case 'emptyCart':
        return t('errors.emptyCart');
      case 'cardDeclined':
        return t('errors.cardDeclined');
      case 'cardExpiryOrCvc':
        return t('errors.cardExpiryOrCvc');
      case 'invalidCardNumber':
        return t('errors.invalidCardNumber');
      case 'checkFields':
        return t('errors.checkFields');
      case 'extra':
        return error.messages.map(translateBackendMessage).join(' ');
      case 'createFailed':
        return t('errors.createFailed', {
          detail: error.detail ?? tCommon('tryAgainLater'),
        });
    }
  }

  function updateField(field: CheckoutField, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const clientErrors = validateCheckoutForm(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStockIssues([]);
      setFormError({ kind: 'fixFields' });
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setStockIssues([]);

    const payload: CheckoutPayload = {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      card_number: form.card_number.replace(/\s+/g, ''),
      card_expiry: form.card_expiry.trim(),
      card_cvc: form.card_cvc.trim(),
    };

    const result = await placeOrder(payload);

    if (!result.error && result.data) {
      await onOrderCreated(result.data.order_no);
      return;
    }

    setIsSubmitting(false);

    if (result.status === 409) {
      setStockIssues(result.stockItems ?? []);
      setFormError({ kind: 'stockInsufficient' });
      return;
    }

    if (result.status === 400) {
      if (result.error === 'Cart is empty') {
        await onCartRefreshNeeded();
        setFormError({ kind: 'emptyCart' });
        return;
      }

      if (result.fieldErrors) {
        const nextFieldErrors: Partial<
          Record<CheckoutField, CheckoutFieldError>
        > = {};
        const extraMessages: string[] = [];

        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          if (KNOWN_FIELDS.has(key)) {
            nextFieldErrors[key as CheckoutField] = {
              kind: 'backend',
              messages,
            };
          } else {
            extraMessages.push(...messages);
          }
        }

        setFieldErrors(nextFieldErrors);

        if (result.reason === 'card_declined') {
          if (
            result.fieldErrors.card_expiry?.length ||
            result.fieldErrors.card_cvc?.length
          ) {
            setFormError({ kind: 'cardExpiryOrCvc' });
          } else {
            setFormError({ kind: 'cardDeclined' });
          }
          return;
        }

        if (result.reason === 'invalid_card_number') {
          setFormError({ kind: 'invalidCardNumber' });
          return;
        }

        if (extraMessages.length > 0) {
          setFormError({ kind: 'extra', messages: extraMessages });
          return;
        }
      }

      if (result.reason === 'card_declined') {
        setFormError({ kind: 'cardDeclined' });
        return;
      }
      if (result.reason === 'invalid_card_number') {
        setFormError({ kind: 'invalidCardNumber' });
        return;
      }

      setFormError({ kind: 'checkFields' });
      return;
    }

    setFormError({ kind: 'createFailed', detail: result.error });
  }

  const renderedFormError = renderFormError(formError);
  const fullNameError = renderFieldError(fieldErrors.full_name);
  const emailError = renderFieldError(fieldErrors.email);
  const phoneError = renderFieldError(fieldErrors.phone);
  const addressError = renderFieldError(fieldErrors.address);
  const cardNumberError = renderFieldError(fieldErrors.card_number);
  const cardExpiryError = renderFieldError(fieldErrors.card_expiry);
  const cardCvcError = renderFieldError(fieldErrors.card_cvc);

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-6"
      >
        {renderedFormError && (
          <Alert variant="error" className="space-y-3">
            <p className="font-medium">{renderedFormError}</p>
            {stockIssues.length > 0 && (
              <>
                <ul className="list-disc space-y-1 pl-5 text-xs">
                  {stockIssues.map((issue) => (
                    <li key={`${issue.product}-${issue.available}`}>
                      {t('stockIssueLine', {
                        product: issue.product,
                        requested: issue.requested,
                        available: issue.available,
                      })}
                    </li>
                  ))}
                </ul>
                <div>
                  <ButtonLink href="/cart" variant="secondary" size="sm">
                    {t('adjustCartButton')}
                  </ButtonLink>
                </div>
              </>
            )}
          </Alert>
        )}

        {/* 收件資訊卡片 */}
        <section
          aria-label={t('shipping.sectionAria')}
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div className="border-b border-border pb-4">
            <h2 className="text-lg font-bold text-foreground">
              {t('shipping.heading')}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('shipping.subtitle')}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-full-name"
                className="block text-sm font-medium text-foreground"
              >
                {t('shipping.fullNameLabel')}
              </label>
              <input
                id="checkout-full-name"
                name="full_name"
                type="text"
                autoComplete="name"
                maxLength={150}
                required
                value={form.full_name}
                aria-invalid={Boolean(fullNameError)}
                onChange={(e) => updateField('full_name', e.target.value)}
                placeholder={t('shipping.fullNamePlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fullNameError ? 'border-destructive' : 'border-input'
                }`}
              />
              {fullNameError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fullNameError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="block text-sm font-medium text-foreground"
              >
                {t('shipping.emailLabel')}
              </label>
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                aria-invalid={Boolean(emailError)}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder={t('shipping.emailPlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  emailError ? 'border-destructive' : 'border-input'
                }`}
              />
              {emailError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {emailError}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-medium text-foreground"
              >
                {t('shipping.phoneLabel')}
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                required
                value={form.phone}
                aria-invalid={Boolean(phoneError)}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder={t('shipping.phonePlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  phoneError ? 'border-destructive' : 'border-input'
                }`}
              />
              {phoneError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {phoneError}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-address"
                className="block text-sm font-medium text-foreground"
              >
                {t('shipping.addressLabel')}
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                required
                value={form.address}
                aria-invalid={Boolean(addressError)}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder={t('shipping.addressPlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  addressError ? 'border-destructive' : 'border-input'
                }`}
              />
              {addressError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {addressError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 模擬信用卡付款卡片 */}
        <section
          aria-label={t('payment.sectionAria')}
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div className="border-b border-border pb-4">
            <h2 className="text-lg font-bold text-foreground">
              {t('payment.heading')}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('payment.subtitle')}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-card-number"
                className="block text-sm font-medium text-foreground"
              >
                {t('payment.cardNumberLabel')}
              </label>
              <input
                id="checkout-card-number"
                name="card_number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={23}
                required
                value={form.card_number}
                aria-invalid={Boolean(cardNumberError)}
                onChange={(e) =>
                  updateField(
                    'card_number',
                    e.target.value.replace(/[^\d\s]/g, ''),
                  )
                }
                placeholder={t('payment.cardNumberPlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  cardNumberError ? 'border-destructive' : 'border-input'
                }`}
              />
              {cardNumberError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {cardNumberError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-card-expiry"
                className="block text-sm font-medium text-foreground"
              >
                {t('payment.cardExpiryLabel')}
              </label>
              <input
                id="checkout-card-expiry"
                name="card_expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                maxLength={5}
                required
                value={form.card_expiry}
                aria-invalid={Boolean(cardExpiryError)}
                onChange={(e) =>
                  updateField(
                    'card_expiry',
                    formatExpiryInput(e.target.value, form.card_expiry),
                  )
                }
                placeholder={t('payment.cardExpiryPlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  cardExpiryError ? 'border-destructive' : 'border-input'
                }`}
              />
              {cardExpiryError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {cardExpiryError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-card-cvc"
                className="block text-sm font-medium text-foreground"
              >
                {t('payment.cardCvcLabel')}
              </label>
              <input
                id="checkout-card-cvc"
                name="card_cvc"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                maxLength={4}
                required
                value={form.card_cvc}
                aria-invalid={Boolean(cardCvcError)}
                onChange={(e) =>
                  updateField('card_cvc', e.target.value.replace(/\D/g, ''))
                }
                placeholder={t('payment.cardCvcPlaceholder')}
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  cardCvcError ? 'border-destructive' : 'border-input'
                }`}
              />
              {cardCvcError && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {cardCvcError}
                </p>
              )}
            </div>
          </div>

          <Alert variant="info" size="sm" className="mt-5 leading-relaxed">
            {t.rich('payment.testCardHint', {
              code: (chunks) => <span className="font-mono">{chunks}</span>,
              strongCode: (chunks) => (
                <span className="font-mono font-semibold text-foreground">
                  {chunks}
                </span>
              ),
            })}
          </Alert>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/cart"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              {t('payment.backToCartEdit')}
            </Link>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full sm:w-auto sm:min-w-44"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <CreditCard className="size-4" aria-hidden="true" />
              )}
              <span>
                {isSubmitting ? t('payment.submitting') : t('payment.submit')}
              </span>
            </Button>
          </div>
        </section>
      </form>

      {/* 右側：訂單商品摘要 */}
      <aside
        aria-label={t('summary.asideAria')}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm lg:sticky lg:top-24"
      >
        <div className="flex items-baseline justify-between border-b border-border pb-4">
          <h2 className="text-lg font-bold text-foreground">
            {t('summary.heading')}
          </h2>
          <span className="text-xs font-medium text-muted-foreground">
            {t('summary.itemCount', { count: cart.total_quantity })}
          </span>
        </div>

        <ul className="divide-y divide-border">
          {cart.items.map((item) => {
            const imgSrc = toProxyMediaPath(item.image);
            return (
              <li key={item.variant_id} className="flex gap-3 py-3 first:pt-0">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                  {imgSrc ? (
                    <Image
                      src={imgSrc}
                      alt={item.product_name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground/70">
                      {tCommon('noImageShort')}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.product_name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.color?.name ?? tCommon('singleColor')} / {item.size} ×{' '}
                    {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground">
                  {formatPrice(item.subtotal)}
                </p>
              </li>
            );
          })}
        </ul>

        <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">
              {t('summary.shippingFeeLabel')}
            </dt>
            <dd className="font-medium text-accent">
              {t('summary.freeShipping')}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">
              {t('summary.estimatedPointsLabel')}
            </dt>
            <dd className="font-medium text-accent">
              {t('summary.estimatedPointsValue', {
                points: estimatedPoints.toLocaleString('en-HK'),
              })}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <dt className="font-semibold text-foreground">
              {t('summary.totalDueLabel')}
            </dt>
            <dd className="text-xl font-bold text-foreground">
              {formatPrice(cart.total_price)}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

export default function CheckoutView() {
  const t = useTranslations('Checkout');
  const tCommon = useTranslations('Common');
  const { user, refreshProfile } = useAuth();
  const {
    cart,
    isLoading: isCartLoading,
    cartError,
    refreshCart,
  } = useCart();
  const router = useRouter();
  const [completedOrderNo, setCompletedOrderNo] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  const items = cart?.items ?? [];

  async function handleOrderCreated(orderNo: string) {
    setCompletedOrderNo(orderNo);
    await Promise.all([refreshCart(), refreshProfile()]);
    router.push(`/orders/${encodeURIComponent(orderNo)}`);
  }

  async function handleCartRefreshNeeded() {
    await refreshCart();
  }

  return (
    <>
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('heading')}
          </h1>
          <Link
            href="/cart"
            className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
          >
            {t('backToCart')}
          </Link>
        </div>
      </header>

      {completedOrderNo ? (
        <section
          aria-label={t('successAria')}
          className="mt-8 rounded-2xl border border-border bg-surface px-6 py-16 text-center shadow-sm"
        >
          <p className="text-sm font-semibold text-accent">
            {t('paymentSuccess')}
          </p>
          <h2 className="mt-2 text-xl font-bold text-foreground">
            {t('orderCreatedTitle', { orderNo: completedOrderNo })}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('redirectingHint')}
          </p>
        </section>
      ) : isCartLoading ? (
        <CheckoutSkeleton ariaLabel={t('skeletonAria')} />
      ) : !cart && cartError ? (
        <div className="mt-8 space-y-4">
          <Alert>{t('cartLoadError', { error: cartError })}</Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refreshCart()}
          >
            {tCommon('retry')}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section
          aria-label={t('emptyAria')}
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            {t('emptyTitle')}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('emptyDescription')}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/products" size="lg">
              {tCommon('startShopping')}
            </ButtonLink>
            <ButtonLink href="/orders" variant="secondary" size="lg">
              {t('viewOrders')}
            </ButtonLink>
          </div>
        </section>
      ) : cart ? (
        <CheckoutFormSection
          key={user.id}
          user={user}
          cart={cart}
          onOrderCreated={handleOrderCreated}
          onCartRefreshNeeded={handleCartRefreshNeeded}
        />
      ) : null}
    </>
  );
}
