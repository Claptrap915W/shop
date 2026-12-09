'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

function translateBackendFieldMessage(message: string): string {
  if (message === 'Payment was declined by issuer.') {
    return '發卡銀行拒絕此筆交易，請更換其他信用卡。';
  }
  if (message === 'Invalid card number.') {
    return '信用卡卡號格式不正確，請輸入 13 至 19 位數字卡號。';
  }
  return message;
}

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
): Partial<Record<CheckoutField, string>> {
  const errors: Partial<Record<CheckoutField, string>> = {};

  const fullName = form.full_name.trim();
  if (!fullName) {
    errors.full_name = '請填寫收件人姓名。';
  } else if (fullName.length > 150) {
    errors.full_name = '收件人姓名不可超過 150 字。';
  }

  const email = form.email.trim();
  if (!email) {
    errors.email = '請填寫電子郵件。';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = '請輸入正確的電子郵件格式。';
  }

  const phone = form.phone.trim();
  if (!phone) {
    errors.phone = '請填寫聯絡電話。';
  } else if (phone.length > 20) {
    errors.phone = '聯絡電話不可超過 20 字。';
  }

  if (!form.address.trim()) {
    errors.address = '請填寫收件地址。';
  }

  const cardDigits = form.card_number.replace(/\s+/g, '');
  if (!CARD_DIGITS_PATTERN.test(cardDigits)) {
    errors.card_number = '請輸入 13 至 19 位數字信用卡卡號。';
  }

  const expiry = form.card_expiry.trim();
  if (!EXPIRY_PATTERN.test(expiry)) {
    errors.card_expiry = '有效期限格式需為 MM/YY（例如 12/28）。';
  } else if (isCardExpired(expiry)) {
    errors.card_expiry = '此信用卡已過期，請更換有效卡片。';
  }

  const cvc = form.card_cvc.trim();
  if (!CVC_PATTERN.test(cvc)) {
    errors.card_cvc = '安全碼（CVC）需為 3 至 4 位數字。';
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

function CheckoutSkeleton() {
  return (
    <div
      aria-label="載入結帳資訊中"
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
    Partial<Record<CheckoutField, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [stockIssues, setStockIssues] = useState<CheckoutStockIssue[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const estimatedPoints = Math.max(0, Math.floor(Number(cart.total_price) || 0));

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
      setFormError('請先修正表單中標示的欄位內容後再送出。');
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
      setFormError(
        result.error ?? '部分商品庫存不足，請先返回購物車調整數量後再試。',
      );
      return;
    }

    if (result.status === 400) {
      if (result.error === 'Cart is empty') {
        await onCartRefreshNeeded();
        setFormError('你的購物車目前是空的，無法建立訂單。');
        return;
      }

      if (result.fieldErrors) {
        const nextFieldErrors: Partial<Record<CheckoutField, string>> = {};
        const extraMessages: string[] = [];

        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          const translated = messages
            .map(translateBackendFieldMessage)
            .join(' ');
          if (KNOWN_FIELDS.has(key)) {
            nextFieldErrors[key as CheckoutField] = translated;
          } else {
            extraMessages.push(translated);
          }
        }

        setFieldErrors(nextFieldErrors);

        if (result.reason === 'card_declined') {
          setFormError(
            result.error ??
              '信用卡交易遭發卡銀行拒絕，購物車商品已為你保留，請更換其他卡號後再試。',
          );
          return;
        }

        if (extraMessages.length > 0) {
          setFormError(extraMessages.join(' '));
          return;
        }
      }

      setFormError(result.error ?? '請檢查表單欄位輸入內容後再試。');
      return;
    }

    setFormError(`建立訂單失敗（${result.error ?? '請稍後再試'}）`);
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-6"
      >
        {formError && (
          <Alert variant="error" className="space-y-3">
            <p className="font-medium">{formError}</p>
            {stockIssues.length > 0 && (
              <>
                <ul className="list-disc space-y-1 pl-5 text-xs">
                  {stockIssues.map((issue) => (
                    <li key={`${issue.product}-${issue.available}`}>
                      {issue.product}：欲購 {issue.requested} 件，目前庫存僅剩{' '}
                      {issue.available} 件
                    </li>
                  ))}
                </ul>
                <div>
                  <ButtonLink href="/cart" variant="secondary" size="sm">
                    返回購物車調整數量
                  </ButtonLink>
                </div>
              </>
            )}
          </Alert>
        )}

        {/* 收件資訊卡片 */}
        <section
          aria-label="收件資訊"
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div className="border-b border-border pb-4">
            <h2 className="text-lg font-bold text-foreground">收件資訊</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              已為你自動預填會員資料，下單後將作為本筆訂單的收件快照保存。
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-full-name"
                className="block text-sm font-medium text-foreground"
              >
                收件人姓名
              </label>
              <input
                id="checkout-full-name"
                name="full_name"
                type="text"
                autoComplete="name"
                maxLength={150}
                required
                value={form.full_name}
                aria-invalid={Boolean(fieldErrors.full_name)}
                onChange={(e) => updateField('full_name', e.target.value)}
                placeholder="請輸入收件人姓名"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.full_name ? 'border-destructive' : 'border-input'
                }`}
              />
              {fieldErrors.full_name && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.full_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="block text-sm font-medium text-foreground"
              >
                電子郵件（Email）
              </label>
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                aria-invalid={Boolean(fieldErrors.email)}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.email ? 'border-destructive' : 'border-input'
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-medium text-foreground"
              >
                聯絡電話
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                required
                value={form.phone}
                aria-invalid={Boolean(fieldErrors.phone)}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="例如 9123 4567 或 0912345678"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.phone ? 'border-destructive' : 'border-input'
                }`}
              />
              {fieldErrors.phone && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-address"
                className="block text-sm font-medium text-foreground"
              >
                收件地址
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                required
                value={form.address}
                aria-invalid={Boolean(fieldErrors.address)}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="請輸入完整收件地址"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.address ? 'border-destructive' : 'border-input'
                }`}
              />
              {fieldErrors.address && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.address}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 模擬信用卡付款卡片 */}
        <section
          aria-label="付款資訊"
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div className="border-b border-border pb-4">
            <h2 className="text-lg font-bold text-foreground">信用卡付款</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              模擬付款環境，系統僅記錄卡號末四碼，不會儲存完整卡號或安全碼。
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-card-number"
                className="block text-sm font-medium text-foreground"
              >
                信用卡卡號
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
                aria-invalid={Boolean(fieldErrors.card_number)}
                onChange={(e) =>
                  updateField(
                    'card_number',
                    e.target.value.replace(/[^\d\s]/g, ''),
                  )
                }
                placeholder="4111 1111 1111 1111"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.card_number
                    ? 'border-destructive'
                    : 'border-input'
                }`}
              />
              {fieldErrors.card_number && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.card_number}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-card-expiry"
                className="block text-sm font-medium text-foreground"
              >
                有效期限（MM/YY）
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
                aria-invalid={Boolean(fieldErrors.card_expiry)}
                onChange={(e) =>
                  updateField(
                    'card_expiry',
                    formatExpiryInput(e.target.value, form.card_expiry),
                  )
                }
                placeholder="12/28"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.card_expiry
                    ? 'border-destructive'
                    : 'border-input'
                }`}
              />
              {fieldErrors.card_expiry && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.card_expiry}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-card-cvc"
                className="block text-sm font-medium text-foreground"
              >
                安全碼（CVC）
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
                aria-invalid={Boolean(fieldErrors.card_cvc)}
                onChange={(e) =>
                  updateField('card_cvc', e.target.value.replace(/\D/g, ''))
                }
                placeholder="123"
                className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
                  fieldErrors.card_cvc ? 'border-destructive' : 'border-input'
                }`}
              />
              {fieldErrors.card_cvc && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {fieldErrors.card_cvc}
                </p>
              )}
            </div>
          </div>

          <Alert variant="info" size="sm" className="mt-5 leading-relaxed">
            測試提示：輸入任意未過期卡號（例：<span className="font-mono">4111 1111 1111 1111</span>）即可模擬付款成功；輸入末四碼為{' '}
            <span className="font-mono font-semibold text-foreground">0002</span>（例：
            <span className="font-mono">4111 1111 1111 0002</span>）可測試發卡行拒付並保留購物車。
          </Alert>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/cart"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              ← 返回購物車修改
            </Link>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full sm:w-auto sm:min-w-44"
            >
              {isSubmitting ? '處理付款中...' : '確認並付款'}
            </Button>
          </div>
        </section>
      </form>

      {/* 右側：訂單商品摘要 */}
      <aside
        aria-label="結帳訂單摘要"
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm lg:sticky lg:top-24"
      >
        <div className="flex items-baseline justify-between border-b border-border pb-4">
          <h2 className="text-lg font-bold text-foreground">訂單摘要</h2>
          <span className="text-xs font-medium text-muted-foreground">
            共 {cart.total_quantity} 件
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
                      無圖
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.product_name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.color?.name ?? '單一顏色'} ／ {item.size} ×{' '}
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
            <dt className="text-muted-foreground">運費</dt>
            <dd className="font-medium text-accent">免運費</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">預計獲得會員積分</dt>
            <dd className="font-medium text-accent">
              +{estimatedPoints.toLocaleString('en-HK')} 積分
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <dt className="font-semibold text-foreground">應付總額</dt>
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
          Checkout
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            結帳付款
          </h1>
          <Link
            href="/cart"
            className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
          >
            返回購物車
          </Link>
        </div>
      </header>

      {completedOrderNo ? (
        <section
          aria-label="訂單建立成功"
          className="mt-8 rounded-2xl border border-border bg-surface px-6 py-16 text-center shadow-sm"
        >
          <p className="text-sm font-semibold text-accent">付款成功</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">
            訂單 {completedOrderNo} 已建立
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            正在為你前往訂單詳情頁面並同步會員積分...
          </p>
        </section>
      ) : isCartLoading ? (
        <CheckoutSkeleton />
      ) : !cart && cartError ? (
        <div className="mt-8 space-y-4">
          <Alert>
            無法取得購物車內容（{cartError}），請確認後端 API 服務是否已啟動。
          </Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refreshCart()}
          >
            重新整理
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section
          aria-label="空購物車提示"
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            你的購物車目前是空的
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            請先將想購買的商品加入購物車，再回來完成結帳付款。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/products" size="lg">
              去逛逛
            </ButtonLink>
            <ButtonLink href="/orders" variant="secondary" size="lg">
              查看歷史訂單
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
