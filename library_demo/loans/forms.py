"""
WORKED：範本流程用的借閱表單，示範「敏感資料在邊界就丟棄」的模式
（對應 shop checkout.html 的 CheckoutForm.get_payment_data，只把卡號末四位
往下傳，全卡號不進 service 層）。

這裡的類比：會員證件號碼（member_id_number）只在表單驗證格式，
真正往下傳 service 層的 get_checkout_data() 只帶「末四位」，
用來示範一件事——不是資料庫欄位需要保密，而是表單／serializer 邊界本身
就該把不必要的敏感資料丟棄，而不是全部往後傳、指望後面的人記得不要用它。
"""

from django import forms


class LoanCheckoutForm(forms.Form):
    member_id_number = forms.CharField(max_length=20, min_length=6)
    note = forms.CharField(max_length=200, required=False)

    def clean_member_id_number(self):
        value = self.cleaned_data["member_id_number"].strip()
        if not value.isalnum():
            raise forms.ValidationError("證件號碼格式不正確")
        return value

    def get_checkout_data(self):
        """
        邊界丟棄：只回傳末四位＋note，不回傳完整證件號碼。
        service 層／Loan model 永遠看不到完整號碼，也就永遠不會不小心存下來。
        """
        full = self.cleaned_data["member_id_number"]
        return {
            "member_id_last4": full[-4:],
            "note": self.cleaned_data.get("note", ""),
        }
