import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { HomePage } from '@/pages/home/HomePage'
import { AboutPage } from '@/pages/about/AboutPage'
import { ProductsPage } from '@/pages/products/ProductsPage'
import { ProductDetailPage } from '@/pages/products/ProductDetailPage'
import { CommunityPage } from '@/pages/community/CommunityPage'
import { ContactPage } from '@/pages/contact/ContactPage'
import { ShopPage } from '@/pages/shop/ShopPage'
import { ShopDetailPage } from '@/pages/shop/detail/ShopDetailPage'
import { GroupOrderPage } from '@/pages/group-order/GroupOrderPage'
import { CartPage } from '@/pages/cart/CartPage'
import { CheckoutPage } from '@/pages/checkout/CheckoutPage'
import { CheckoutSuccessPage } from '@/pages/checkout/CheckoutSuccessPage'
import { CheckoutFailPage } from '@/pages/checkout/CheckoutFailPage'
import { SignInPage } from '@/pages/auth/SignInPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import { MyPage } from '@/pages/account/MyPage'
import { TermsPage } from '@/pages/legal/TermsPage'
import { PrivacyPage } from '@/pages/legal/PrivacyPage'
import { RefundPage } from '@/pages/legal/RefundPage'
import { HanjanghanjeolPrivacyPage } from '@/pages/legal/HanjanghanjeolPrivacyPage'
import { HanjanghanjeolTermsPage } from '@/pages/legal/HanjanghanjeolTermsPage'
import { HanjanghanjeolGuidelinesPage } from '@/pages/legal/HanjanghanjeolGuidelinesPage'
import { AdminLayout } from '@/pages/admin/AdminLayout'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { MembersPage } from '@/pages/admin/MembersPage'
import { MemberDetailPage } from '@/pages/admin/MemberDetailPage'
import { OrdersPage } from '@/pages/admin/OrdersPage'
import { OrderDetailPage } from '@/pages/admin/OrderDetailPage'
import { ProductsPage as AdminProductsPage } from '@/pages/admin/ProductsPage'
import { SettingsPage } from '@/pages/admin/SettingsPage'
import { CustomerInsightsPage } from '@/pages/admin/CustomerInsightsPage'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { ScrollToTop } from '@/app/ScrollToTop'
import { Analytics } from '@/app/Analytics'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

// gh-pages serves under /dolf/ in production; BASE_URL handles both envs.
const basename = import.meta.env.BASE_URL

export function App() {
  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <Analytics />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:slug" element={<ProductDetailPage />} />
          <Route path="community" element={<CommunityPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/:slug" element={<ShopDetailPage />} />
          <Route path="group-order" element={<GroupOrderPage />} />
          <Route path="cart" element={<CartPage />} />
          {/* Guest checkout allowed — no auth gate. */}
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="checkout/success" element={<CheckoutSuccessPage />} />
          <Route path="checkout/fail" element={<CheckoutFailPage />} />
          <Route path="signin" element={<SignInPage />} />
          <Route path="signup" element={<SignUpPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route
            path="mypage"
            element={
              <ProtectedRoute>
                <MyPage />
              </ProtectedRoute>
            }
          />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="refund" element={<RefundPage />} />
          {/*
            한장한절 앱 전용 문서 — 스토어 심사가 이 URL을 그대로 엽니다.
            앱의 app.json이 terms/guidelines 주소를 직접 걸고 있어, 경로를
            바꾸면 앱이 죽은 링크를 겁니다.
          */}
          <Route
            path="hanjanghanjeol/privacy"
            element={<HanjanghanjeolPrivacyPage />}
          />
          <Route
            path="hanjanghanjeol/terms"
            element={<HanjanghanjeolTermsPage />}
          />
          <Route
            path="hanjanghanjeol/guidelines"
            element={<HanjanghanjeolGuidelinesPage />}
          />
          <Route path="*" element={<PlaceholderPage title="Not Found" />} />
        </Route>

        <Route
          path="admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="insights" element={<CustomerInsightsPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="members/:id" element={<MemberDetailPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
