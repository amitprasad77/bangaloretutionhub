# 🚀 Deployment Checklist

## ✅ Step 1: Code Pushed to GitHub
- [x] All changes committed
- [x] Payment integration added
- [x] Pushed to GitHub

---

## 🔄 Step 2: Deploy to Vercel

### A. Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel to access your repositories

### B. Import Project
1. Click **"Add New Project"**
2. Select: **bangalore-tuition-hub** repository
3. Click **"Import"**

### C. Configure Build Settings
✅ Auto-detected (no changes needed):
- Framework: Next.js
- Root Directory: `./`
- Build Command: `npm run build`
- Output Directory: `.next`

### D. Add Environment Variables

**REQUIRED VARIABLES:**

```bash
# Supabase (COPY FROM YOUR .env.local)
NEXT_PUBLIC_SUPABASE_URL=https://xggcoetorybokwdjjvlc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi... (copy from Supabase dashboard)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi... (copy from Supabase dashboard)

# Database
DATABASE_URL=postgresql://postgres.xggcoetorybokwdjjvlc:Amitprasad%401072@aws-0-eu-west-1.pooler.supabase.com:5432/postgres

# Admin
ADMIN_EMAIL=bangaloretuitionhub@gmail.com
ADMIN_PASSWORD=Adminpass123

# App URL (use your Vercel URL after first deployment)
NEXT_PUBLIC_APP_URL=https://your-project-name.vercel.app
```

**OPTIONAL (Add Later for Payments):**

```bash
# Razorpay
RAZORPAY_KEY_ID=rzp_live_xxxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

### E. Deploy
1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. You'll get a URL like: `https://bangalore-tuition-hub-xxxx.vercel.app`

---

## ✅ Step 3: Post-Deployment Setup

### A. Update App URL
1. Copy your Vercel deployment URL
2. Go to Vercel Project Settings → Environment Variables
3. Update `NEXT_PUBLIC_APP_URL` to your actual URL
4. Click "Redeploy" (or push a commit to trigger auto-deploy)

### B. Verify Deployment
Visit your URL and check:
- [ ] Homepage loads correctly
- [ ] All sections visible (Hero, Subjects, Pricing, etc.)
- [ ] No console errors (F12 → Console)
- [ ] Mobile responsive works

### C. Seed Database (REQUIRED!)

Your local database should already be seeded. If production database is empty:

```bash
# Update DATABASE_URL in .env.local to production
# Then run:
npm run db:seed
```

This adds:
- ✅ 20+ Bangalore areas with coordinates
- ✅ 12 subjects (Maths, Physics, Chemistry, etc.)
- ✅ 1000+ pricing plan combinations
- ✅ 7 FAQs

---

## ✅ Step 4: Configure Supabase for Production

### A. Update Supabase Auth Settings
1. Go to: https://supabase.com → Your Project
2. Navigate to: **Authentication → URL Configuration**
3. Add your Vercel URL to **Site URL**:
   ```
   https://your-project.vercel.app
   ```
4. Add to **Redirect URLs**:
   ```
   https://your-project.vercel.app/reset-password
   https://your-project.vercel.app/parent-dashboard
   https://your-project.vercel.app/tutor-dashboard
   https://your-project.vercel.app/admin
   ```

### B. Test Authentication
- [ ] Sign up as Parent
- [ ] Sign up as Tutor
- [ ] Password reset works
- [ ] Email verification arrives

---

## ✅ Step 5: Test Core Flows

### Parent Flow
- [ ] Sign up as parent
- [ ] Submit enquiry
- [ ] View enquiry status

### Tutor Flow
- [ ] Sign up as tutor
- [ ] Complete profile
- [ ] Wait for admin verification

### Admin Flow
- [ ] Login with admin credentials
- [ ] View dashboard
- [ ] Approve a tutor
- [ ] Match tutor to enquiry
- [ ] View bookings

---

## 🔄 Step 6: Optional - Custom Domain

### A. Buy Domain (if not already)
Recommended registrars:
- Namecheap
- GoDaddy
- Google Domains

### B. Add to Vercel
1. Go to Vercel Project Settings → Domains
2. Add your custom domain: `bangaloretuitionhub.com`
3. Follow Vercel's DNS configuration instructions
4. Update nameservers at your registrar

### C. Update Environment Variables
```bash
NEXT_PUBLIC_APP_URL=https://bangaloretuitionhub.com
```

### D. Update Supabase URLs
Add your custom domain to Supabase Auth settings (Step 4A above)

---

## 💳 Step 7: Payment Gateway Setup (When Ready)

### Razorpay
1. Sign up at: https://razorpay.com
2. Complete KYC verification
3. Get API keys from Dashboard
4. Add webhook URL in Razorpay:
   ```
   https://your-domain.com/api/payments/webhook/razorpay
   ```
5. Add keys to Vercel environment variables

### Stripe
1. Sign up at: https://stripe.com
2. Complete business verification
3. Get API keys from Developers section
4. Add webhook URL in Stripe:
   ```
   https://your-domain.com/api/payments/webhook/stripe
   ```
5. Listen for events: `payment_intent.succeeded`, `payment_intent.payment_failed`
6. Add keys to Vercel environment variables

---

## 🎯 Step 8: SEO Setup

### A. Create Google Search Console Account
1. Go to: https://search.google.com/search-console
2. Add your property (domain or URL)
3. Verify ownership (Vercel makes this easy)

### B. Submit Sitemap (Future)
Once you create sitemap:
```
https://your-domain.com/sitemap.xml
```

### C. Add Google Analytics (Optional)
1. Create GA4 property
2. Add tracking code to `app/layout.tsx`

---

## ✅ DEPLOYMENT COMPLETE CHECKLIST

Final verification:

- [ ] Site is live at Vercel URL
- [ ] All environment variables configured
- [ ] Database seeded with subjects, areas, pricing
- [ ] Supabase auth configured for production URL
- [ ] Homepage loads without errors
- [ ] Parent signup works
- [ ] Tutor signup works
- [ ] Admin login works
- [ ] Mobile responsive verified

---

## 🎉 YOU'RE LIVE!

Your platform is now deployed and ready for users!

**Next Steps:**
1. Create some real tutor profiles
2. Test booking flow end-to-end
3. Set up payment gateways (when ready to accept payments)
4. Start marketing!

**Share your platform:** 
Send your Vercel URL to test users and get feedback!

---

## 🆘 Troubleshooting

### Build Fails on Vercel
- Check build logs for specific errors
- Verify all environment variables are set
- Try building locally: `npm run build`

### Pages Show 404
- Ensure routes are correct
- Check Vercel deployment logs
- Verify app/page.tsx exists

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check Supabase project is active
- Try connection pooler URL (port 5432)

### Authentication Not Working
- Check NEXT_PUBLIC_SUPABASE_URL and keys
- Verify redirect URLs in Supabase
- Check browser console for errors

---

**Need Help?**
Check the logs:
- Vercel: Project → Deployments → View Function Logs
- Supabase: Project → Logs
- Browser: F12 → Console
