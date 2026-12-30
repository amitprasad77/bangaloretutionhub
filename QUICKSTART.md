# Quick Start Guide - Bangalore Tuition Hub

Get your tutoring platform up and running in 10 minutes!

## 🎯 Prerequisites Checklist

Before you begin, make sure you have:
- [ ] Node.js 18 or higher installed
- [ ] A code editor (VS Code recommended)
- [ ] A Supabase account (free tier is fine)

## 🚀 Step-by-Step Setup

### Step 1: Create Supabase Project (5 minutes)

1. **Go to [supabase.com](https://supabase.com)** and sign up/login
2. **Click "New Project"**
   - Choose an organization (or create one)
   - Name: `bangalore-tuition-hub`
   - Database Password: Create a strong password (save it!)
   - Region: Choose Singapore (closest Vercel region to Bangalore)
   - Click "Create new project"
3. **Wait 2-3 minutes** for project to be provisioned

### Step 2: Get Your Credentials

Once your project is ready:

1. **Get API Keys:**
   - Go to **Settings** (gear icon) → **API**
   - Copy `Project URL` → Save for later
   - Copy `anon public` key → Save for later
   - Copy `service_role` key → Save for later (keep this secret!)

2. **Get Database URL:**
   - Go to **Settings** → **Database**
   - Scroll to **Connection string** → **URI**
   - Copy the connection string
   - Replace `[YOUR-PASSWORD]` with your database password
   - Save for later

### Step 3: Configure Your Project (2 minutes)

1. **Copy the environment file:**
   ```powershell
   Copy-Item .env.local.example .env.local
   ```

2. **Edit `.env.local` with your credentials:**
   ```env
   # Paste your Supabase Project URL
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   
   # Paste your anon public key
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   
   # Paste your service_role key
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
   
   # Paste your database connection string (with password)
   DATABASE_URL=postgresql://postgres:your-password@db.xxxxx.supabase.co:5432/postgres
   
   # Keep this as is for now
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

### Step 4: Run Setup Script (3 minutes)

Open PowerShell in your project folder and run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\setup.ps1
```

The script will:
- ✅ Check Node.js installation
- ✅ Install all dependencies
- ✅ Create database tables
- ✅ Seed initial data (areas, subjects, pricing)

**Answer "y" (yes) to all prompts**

### Step 5: Start Development Server

```powershell
npm run dev
```

Open your browser and go to: **http://localhost:3000**

You should see your tutoring platform homepage! 🎉

---

## 🎨 What You'll See

Your platform includes:
- **Homepage** with hero section, search, features
- **Subject pages** (pre-seeded)
- **Area pages** for Bangalore localities
- **Pricing calculator**
- **Login/Signup pages** (ready for use)

---

## 📊 View Your Database

To see the data that was seeded:

```powershell
npm run db:studio
```

This opens **Prisma Studio** in your browser where you can:
- View all tables
- Browse seeded data (20+ areas, 12 subjects, pricing plans)
- Add/edit records manually

---

## 🧪 Test the Platform

### Create Your First User:

1. Go to http://localhost:3000
2. Click "Sign Up" or "Login"
3. Create an account as:
   - **Parent** - to book tutors
   - **Tutor** - to offer services
   - **Admin** - to manage platform

### Explore Features:

- Search for tutors by subject/area
- Browse subjects and areas
- Use the pricing calculator
- Submit an enquiry

---

## 🛠️ Next Steps

Now that your platform is running, here's what to do next:

### Immediate (This Week):
1. **Customize branding**: Update logo, colors in `tailwind.config.ts`
2. **Add content**: Edit homepage copy in `components/home/`
3. **Test flows**: Try creating enquiries, bookings
4. **Configure auth**: Set up email templates in Supabase

### Soon (Next 2 Weeks):
1. **Complete remaining pages**: Finish tutor profiles, dashboards
2. **Payment integration**: Set up Razorpay/Stripe accounts
3. **Add real tutors**: Create tutor profiles with real data
4. **SEO optimization**: Add meta tags, structured data

### Before Launch (4-6 Weeks):
1. **Testing**: Test all user flows thoroughly
2. **Content**: Add SEO blog posts, area descriptions
3. **Legal**: Add terms, privacy policy, refund policy
4. **Deploy**: Push to Vercel and connect custom domain

---

## 📁 Important Files to Know

```
├── app/page.tsx               # Homepage
├── components/home/           # Homepage sections (edit these!)
├── components/layout/         # Header, Footer
├── prisma/schema.prisma       # Database structure
├── lib/supabase/              # Database connection
├── .env.local                 # Your secret credentials
└── README.md                  # Full documentation
```

---

## 🆘 Troubleshooting

### "Cannot find module" errors
```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

### Database connection fails
- Check DATABASE_URL in `.env.local` has correct password
- Verify Supabase project is active (not paused)
- Try running `npm run db:push` again

### Port 3000 already in use
```powershell
# Use a different port
npm run dev -- -p 3001
```

### Script execution is disabled
```powershell
# Run this first
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

---

## 💡 Pro Tips

1. **Keep Prisma Studio open** while developing to see database changes in real-time
2. **Use hot reload** - Next.js automatically reloads when you edit files
3. **Check browser console** for errors during development
4. **Install React DevTools** browser extension for debugging
5. **Join Next.js Discord** for community support

---

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

## ✅ You're All Set!

You now have a fully functional tutoring platform ready for development. 

**Need help?** Check the main README.md for detailed documentation.

**Ready to customize?** Start with the homepage components in `components/home/`.

Happy coding! 🚀
